// Regression test for the domain provisioning engine. Runs against the real database with
// simulated registrars and a simulated host, then once against the Name.com SANDBOX. It never
// touches a live registrar and removes every row it creates.
//
//   NODE_OPTIONS="--conditions=react-server" npx tsx scripts/test-domain-engine.mts
import fs from "node:fs";
for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) { const m = line.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, ""); }
if (process.env.NAMECOM_ENV === "live") { console.error("Refusing to run: the registrar is in live mode."); process.exit(1); }
delete process.env.ALERT_PUSH_URL; // rehearsed failures must not ring the phone

const { createClient } = await import("@supabase/supabase-js");
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const { createMockRegistrar } = await import("../lib/domains/providers/mock");
const { namecom } = await import("../lib/domains/providers/namecom");
const { mockHosting } = await import("../lib/hosting/mock");
const store = await import("../lib/domains/store");
const { runDueJobs } = await import("../lib/domains/provision");
type Registrar = Parameters<typeof runDueJobs>[0]["registrars"][number];

const owner = { firstName: "Test", lastName: "Customer", address1: "1 Raffles Place", city: "Singapore", state: "Singapore", zip: "048616", country: "SG", email: "support@start50.co", phone: "+6561234567" };
const tag = `s50t${Date.now().toString(36)}`;
const made: string[] = [];
const refunds: string[] = [];
let pass = 0, fail = 0;
const check = (label: string, ok: boolean, extra = "") => { ok ? pass++ : fail++; console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` (${extra})` : ""}`); };
const deps = (...registrars: Registrar[]) => ({ registrars, hosting: mockHosting, refundPayment: async (d: { name: string }) => { refunds.push(d.name); return "test-refund"; } });
const makeDue = async (id: string) => { await db.from("provisioning_jobs").update({ run_after: new Date(Date.now() - 1000).toISOString() }).eq("domain_id", id).eq("status", "queued"); };
const mk = async (name: string, provider: string, quotedCost: number) => {
  const d = await store.insertDomain({ name, provider, source: "registered", registrant: owner, provider_ref: { quotedCost }, price_cents: 1899, renewal_price_cents: 2799 });
  made.push(d.id); return d;
};
const settle = async (id: string, d: ReturnType<typeof deps>, rounds = 8) => { for (let i = 0; i < rounds; i++) { await makeDue(id); if (!(await runDueJobs(d, { domainId: id }))) break; } };
const steps = async (id: string) => (await store.jobsFor(id)).map((j) => `${j.step}:${j.status}`).join(" ");
const live = (s: string) => s === "active" || s === "action_needed";

const cheap = createMockRegistrar("cheap", 11.9, 11.9);
const dear = createMockRegistrar("dear", 13.99, 21.99);

// 1. One registrar, normal purchase
let d = await mk(`${tag}good.com`, "cheap", 11.9);
await store.enqueueJob(d.id, "register"); await store.enqueueJob(d.id, "register");
check("a step queued twice exists once", (await store.jobsFor(d.id)).length === 1);
await settle(d.id, deps(cheap));
let row = (await store.getDomain(d.id))!;
check("normal purchase ends live, waiting for the owner's email confirmation", row.status === "action_needed" && !!row.expires_at && row.host_state.secure === true, `${row.status} | ${await steps(d.id)}`);

// 2. Name taken between quote and purchase
d = await mk(`${tag}taken.com`, "cheap", 11.9);
await store.enqueueJob(d.id, "register"); await settle(d.id, deps(cheap, dear));
row = (await store.getDomain(d.id))!;
check("a taken name is refunded and marked failed", row.status === "failed" && refunds.includes(row.name), await steps(d.id));

// 3. Registrar hiccup on the purchase call
d = await mk(`${tag}slow.com`, "cheap", 11.9);
await store.enqueueJob(d.id, "register"); await runDueJobs(deps(cheap), { domainId: d.id });
const afterHiccup = (await store.jobsFor(d.id))[0];
check("a registrar hiccup schedules a retry, not a refund", afterHiccup.status === "queued" && new Date(afterHiccup.run_after) > new Date(), `${afterHiccup.status}: ${afterHiccup.last_error}`);
await settle(d.id, deps(cheap));
check("and succeeds on the retry", live((await store.getDomain(d.id))!.status), await steps(d.id));

// 4. Price rose everywhere since the quote
d = await mk(`${tag}price.com`, "cheap", 5);
await store.enqueueJob(d.id, "register"); await settle(d.id, deps(cheap, dear));
row = (await store.getDomain(d.id))!;
check("a price rise is never absorbed: refunded, nothing bought", row.status === "failed" && !row.provider_ref.orderId, await steps(d.id));

// 5. Three runners at once
d = await mk(`${tag}race.com`, "cheap", 11.9);
await store.enqueueJob(d.id, "register");
await Promise.all([1, 2, 3].map(() => runDueJobs(deps(cheap), { domainId: d.id })));
const { count } = await db.from("audit_events").select("*", { count: "exact", head: true }).eq("subject", `domain:${d.name}`).eq("action", "domain.registered");
check("three runners at once register a name exactly once", count === 1, `registered events: ${count}`);

// 6. The quoted registrar is down; another sells at or below the quoted cost
d = await mk(`${tag}switch.com`, "dear", 13.99);
dear.down = true;
await store.enqueueJob(d.id, "register"); await settle(d.id, deps(dear, cheap));
row = (await store.getDomain(d.id))!;
check("when the quoted registrar is down, the purchase moves to another at no higher cost", live(row.status) && row.provider === "cheap", `${row.status} via ${row.provider}`);

// 7. The cheap registrar is down and the other costs more than the customer paid for
d = await mk(`${tag}nofallback.com`, "cheap", 11.9);
cheap.down = true; dear.down = false;
await store.enqueueJob(d.id, "register"); await settle(d.id, deps(cheap, dear), 3);
row = (await store.getDomain(d.id))!;
check("a dearer fallback is not used silently: refunded instead", row.status === "failed" && !row.provider_ref.orderId && refunds.includes(row.name), `${row.status} | ${await steps(d.id)}`);
cheap.down = false;

// 8. Name.com sandbox: the real API with a simulated host
if (process.env.NAMECOM_USERNAME && process.env.NAMECOM_TEST_TOKEN) {
  const [q] = await namecom.quote([`${tag}sandbox.com`]);
  d = await mk(`${tag}sandbox.com`, "namecom", q.registerCost!);
  await store.enqueueJob(d.id, "register"); await settle(d.id, deps(namecom));
  row = (await store.getDomain(d.id))!;
  check("Name.com sandbox: registered, DNS set, connected", live(row.status) && !!row.provider_ref.orderId, `${row.status} | ${await steps(d.id)}`);
  await store.enqueueJob(d.id, "refund"); await settle(d.id, deps(namecom));
  row = (await store.getDomain(d.id))!;
  check("Name.com sandbox: the name is handed back and refunded", row.status === "failed" && (row.provider_ref.refunded ?? 0) > 0, `registrar refunded ${row.provider_ref.refunded}`);
} else {
  console.log("SKIP Name.com sandbox (no test token on this machine)");
}

await db.from("domains").delete().in("id", made);
await db.from("audit_events").delete().like("subject", `domain:${tag}%`);
const left = await db.from("domains").select("*", { count: "exact", head: true }).like("name", `${tag}%`);
console.log(`\n${pass} passed, ${fail} failed. Test rows left behind: ${left.count}`);
process.exitCode = fail ? 1 : 0;
