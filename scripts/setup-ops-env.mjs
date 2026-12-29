// One-off: create the two settings the alarms need and store them in Vercel (production,
// sensitive) and in .env.local. Values are generated here and never printed.
//   CRON_SECRET     lets only Vercel's scheduler call the 10-minute health check
//   ALERT_PUSH_URL  the private ntfy topic alarms are pushed to (shown to admins at /admin/health)
// Run from the repo root in the terminal signed in to Start50's Vercel:
//   node scripts/setup-ops-env.mjs            create the settings
//   node scripts/setup-ops-env.mjs --verify   after deploying: run the live checks and send one test alarm
import fs from "node:fs";
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";

const ENV = ".env.local";
const read = () => Object.fromEntries(fs.readFileSync(ENV, "utf8").split(/\r?\n/).map((l) => l.match(/^([A-Z0-9_]+)=(.*)$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^"|"$/g, "")]));
const vercel = (args, input) => spawnSync("vercel.cmd", [...args, "--global-config", ".vercelauth"], { input, encoding: "utf8", shell: true });

if (process.argv.includes("--verify")) {
  const env = read();
  if (!env.CRON_SECRET || !env.ALERT_PUSH_URL) { console.error("Run without --verify first."); process.exit(1); }
  const auth = { headers: { Authorization: `Bearer ${env.CRON_SECRET}` } };
  const checks = await (await fetch("https://start50.co/api/cron/health", auth)).json();
  for (const c of checks.checks ?? []) console.log(`${c.ok ? "OK     " : "FAILING"} ${c.name} — ${c.detail} (${c.ms} ms)`);
  const test = await (await fetch("https://start50.co/api/cron/health?test=1", auth)).json();
  console.log("test alarm accepted by the push service:", test.delivered === true);
  await new Promise((r) => setTimeout(r, 3000));
  const lines = (await (await fetch(`${env.ALERT_PUSH_URL}/json?poll=1&since=5m`)).text()).trim().split("\n").filter(Boolean);
  console.log("alarms on the topic in the last 5 minutes:", lines.map((l) => JSON.parse(l).title).join(" | ") || "none");
  process.exit(0);
}

const have = vercel(["env", "ls", "production"]);
if (have.status !== 0) { console.error("Could not list Vercel variables. Is this terminal signed in?"); process.exit(1); }
const listed = have.stdout + have.stderr;
const local = read();
const wanted = {
  CRON_SECRET: () => randomBytes(32).toString("hex"),
  ALERT_PUSH_URL: () => `https://ntfy.sh/site-alerts-${randomBytes(12).toString("hex")}`,
};
for (const [name, make] of Object.entries(wanted)) {
  if (listed.includes(name)) { console.log(`${name}: already in Vercel, left as it is.`); continue; }
  const value = local[name] ?? make();
  const add = vercel(["env", "add", name, "production", "--sensitive"], value);
  if (add.status !== 0) { console.error(`${name}: Vercel refused it. Nothing more was changed.`); process.exit(1); }
  if (!local[name]) fs.appendFileSync(ENV, `\n${name}=${value}\n`);
  console.log(`${name}: saved to Vercel production and ${ENV}.`);
}
console.log("Done. Deploy for the settings to take effect.");
