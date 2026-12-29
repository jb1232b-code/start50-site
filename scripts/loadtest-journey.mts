// End-to-end journey load test — fires N concurrent guest "customers" at the DEPLOYED
// /api/test-build, so it exercises the real production stack (Vercel 300s cap, the admission
// gate, Anthropic/Higgsfield/Stripe/Supabase). Two stages:
//   --stage paid     : real Stripe TEST charge → site published live (Stage 1)
//   --stage preview  : chat edit each + premium image regen on a subset → preview draft (Stage 2)
//
//   npx tsx scripts/loadtest-journey.mts --stage preview --n 50 --c 50
//   npx tsx scripts/loadtest-journey.mts --stage paid    --n 50 --c 50 --base https://start50.co
//
// Reads START50_TEST_KEY + Supabase service creds from .env.local. Measures the image library
// size before/after (proves every generated image was indexed) and writes all live links to a
// file. NO react-server condition needed — this script only makes HTTP + Supabase REST calls.

import { readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const arg = (name: string, def: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : def;
};
const BASE = arg("base", "https://start50.co").replace(/\/$/, "");
const STAGE = (arg("stage", "preview") === "paid" ? "paid" : "preview") as "paid" | "preview";
const N = Math.max(1, parseInt(arg("n", "50"), 10));
const C = Math.max(1, parseInt(arg("c", "50"), 10));
// --mix cold  → only the novel businesses (forces niche image generation); default mixed.
// --steps build → stop after the build step (no chat edit / premium); default full.
const MIX = arg("mix", "mixed") === "cold" ? "cold" : "mixed";
const STEPS = arg("steps", "full") === "build" ? "build" : "full";
const KEY = process.env.START50_TEST_KEY;
if (!KEY) { console.error("START50_TEST_KEY missing from .env.local"); process.exit(1); }

// ≈20 businesses that map to a SEEDED niche/industry → library reuse, no generation.
const MATCHED = [
  "specialty coffee roastery and cafe in Melbourne", "authentic south indian restaurant, dosa and idli",
  "neapolitan wood-fired pizza restaurant", "mexican taqueria, tacos and burritos",
  "chinese dim sum and noodle restaurant", "japanese sushi and ramen restaurant",
  "thai street food restaurant", "artisan sourdough bakery", "home bakery making custom cakes and cupcakes",
  "healthy meal prep delivery service", "bubble tea and dessert cafe", "boutique womenswear fashion store",
  "streetwear clothing brand for gen z", "balinese traditional handmade jewellery with pearls and corals",
  "diamond and gold fine jewellery boutique", "indian traditional kundan and temple jewellery",
  "hair salon and barbershop", "yoga and pilates studio", "aircon servicing and repair technician",
  "residential plumbing and heating service",
];
// ≈30 novel businesses with no library match → forces live Higgsfield generation.
const COLD = [
  "artisanal mezcal brand, six small-batch mezcals from Oaxaca sold to the trade",
  "custom neon sign maker for bars and events", "competitive axe-throwing venue and bar",
  "vintage typewriter restoration workshop", "alpaca wool farm shop selling hand-knitted garments",
  "bespoke terrarium and rare houseplant studio", "artisan hot-sauce maker using scotch bonnet peppers",
  "custom mechanical keyboard builder and keycap shop", "falconry experience and bird-of-prey centre",
  "handmade Damascus steel chef knife forge", "small-batch natural perfume house with botanical notes",
  "restored vintage motorcycle dealership and cafe", "artisanal gelato cart with Sicilian pistachio",
  "custom surfboard shaping workshop", "heritage letterpress and stationery print studio",
  "specialty gourmet and medicinal mushroom farm", "artisanal cave-aged cheese dairy",
  "small-batch kombucha brewery and taproom", "immersive escape room venue",
  "board-game cafe with a huge library", "independent vinyl record store",
  "aerial drone photography and videography service", "bespoke hat and millinery atelier",
  "custom saltwater reef aquarium design and maintenance", "hand-painted custom skateboard deck art studio",
  "bean-to-bar artisanal chocolate maker", "urban rooftop beekeeping and raw honey brand",
  "vintage film camera repair and sales", "handmade leather bag and satchel atelier",
  "loose-leaf tea blending house with single-origin teas",
];
const EDITS = [
  "make it warmer and more inviting", "add a gallery page", "give it a bolder, more dramatic hero",
  "make the tone more premium and minimal", "add an FAQ section answering common questions",
  "shorten the about section and make it punchier",
];
const PREMIUM = [
  "bright natural light, clean background, product close-ups, no people",
  "moody cinematic tones with rich texture and detail",
  "warm editorial lifestyle shots, shallow depth of field",
];

function businessFor(i: number): string {
  // Interleave matched + cold so both paths run throughout the burst. 50 unique across both.
  // Each block of 5 = 2 matched + 3 cold → 20 matched + 30 cold over 50, no repeats.
  if (MIX === "cold") return COLD[i % COLD.length];
  const block = Math.floor(i / 5), pos = i % 5;
  return pos < 2 ? MATCHED[(block * 2 + pos) % MATCHED.length] : COLD[(block * 3 + (pos - 2)) % COLD.length];
}

type Step = "build" | "edit" | "premium";
type Res = {
  i: number; ok: boolean; business: string; url?: string; imgCount?: number;
  steps: Partial<Record<Step, number>>; // ms per completed step
  failedAt?: Step; error?: string;
};

async function libraryCount(): Promise<number> {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { count } = await sb.from("image_assets").select("*", { count: "exact", head: true });
  return count ?? 0;
}

/** One step = one HTTP call = one real Vercel function (its own 300s budget), as in prod. */
async function call(body: Record<string, unknown>): Promise<{ ok: boolean; j: Record<string, unknown>; ms: number; error?: string }> {
  const t0 = Date.now();
  try {
    const r = await fetch(`${BASE}/api/test-build`, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: KEY, ...body }),
    });
    const text = await r.text();
    let j: Record<string, unknown> = {};
    try { j = JSON.parse(text); } catch { /* e.g. a Vercel 504 timeout page */ }
    const ms = Date.now() - t0;
    if (j.ok) return { ok: true, j, ms };
    return { ok: false, j, ms, error: String(j.error ?? `http ${r.status}${r.status === 504 ? " (function timed out)" : ""}`) };
  } catch (e) {
    return { ok: false, j: {}, ms: Date.now() - t0, error: e instanceof Error ? e.message : String(e) };
  }
}

/** Like the real builder UI: a "high demand" reply is not a failure — wait 6s and ask again. */
let busyRetries = 0;
async function callLikeUi(body: Record<string, unknown>, attempts: number): Promise<Awaited<ReturnType<typeof call>>> {
  const t0 = Date.now();
  let r = await call(body);
  for (let i = 1; i < attempts && !r.ok && /building a lot of sites/i.test(r.error ?? ""); i++) {
    busyRetries++;
    await new Promise((res) => setTimeout(res, 6000));
    r = await call(body);
  }
  return { ...r, ms: Date.now() - t0 }; // what the customer actually waited, retries included
}

async function runOne(i: number): Promise<Res> {
  const business = businessFor(i);
  const n = String(i + 1).padStart(2, "0");
  const res: Res = { i, ok: false, business, steps: {} };
  const sec = (ms: number) => (ms / 1000).toFixed(0) + "s";
  const fail = (step: Step, r: { ms: number; error?: string }): Res => {
    process.stdout.write(`  \u2717 #${n} ${step} FAILED after ${sec(r.ms)}: ${r.error}  ${business.slice(0, 34)}\n`);
    return { ...res, failedAt: step, error: `${step}: ${r.error}` };
  };

  // Step 1 — build (+ Stripe test charge & publish when paid; preview draft otherwise).
  const b = await callLikeUi({ op: "build", idea: business, email: `loadtest+${n}@start50.co`, name: `Load Test ${n}`, mode: STAGE }, 3);
  if (!b.ok) return fail("build", b);
  res.steps.build = b.ms;
  res.url = `${BASE}${b.j.url}`;
  res.imgCount = b.j.imgCount as number;
  const slug = b.j.slug as string;

  if (STAGE === "preview" && STEPS === "full") {
    // Step 2 — a chat edit, as its own request.
    const e = await callLikeUi({ op: "edit", slug, edit: EDITS[i % EDITS.length] }, 2);
    if (!e.ok) return fail("edit", e);
    res.steps.edit = e.ms;
    // Step 3 — premium (Higgsfield Soul) images for ~1 in 6 customers.
    if (i % 6 === 0) {
      const p = await call({ op: "premium", slug, premium: PREMIUM[(i / 6) % PREMIUM.length | 0] });
      if (!p.ok) return fail("premium", p);
      res.steps.premium = p.ms;
    }
  }

  const parts = (Object.entries(res.steps) as [Step, number][]).map(([k, v]) => `${k} ${sec(v)}`).join(" · ");
  process.stdout.write(`  \u2713 #${n} ${parts}  ${res.imgCount}img  ${res.url}  ${business.slice(0, 30)}\n`);
  return { ...res, ok: true };
}

async function main() {
  console.log(`\nJourney load test · stage=${STAGE} · mix=${MIX} · steps=${STEPS} · ${N} customers · concurrency ${C} · ${BASE}`);
  console.log(`Each step is a separate request (own 300s budget), as in production.\n`);
  const libBefore = await libraryCount();
  console.log(`Image library before: ${libBefore.toLocaleString()}\n`);

  const started = Date.now();
  const results: Res[] = [];
  let next = 0;
  const worker = async () => { while (next < N) { const i = next++; results.push(await runOne(i)); } };
  await Promise.all(Array.from({ length: Math.min(C, N) }, worker));
  const wall = (Date.now() - started) / 1000;
  const libAfter = await libraryCount();

  const ok = results.filter((r) => r.ok).sort((a, b) => a.i - b.i);
  const fail = results.filter((r) => !r.ok);
  const s = (ms: number) => (ms / 1000).toFixed(1) + "s";

  console.log(`\n────────── ${STAGE.toUpperCase()} RESULTS ──────────`);
  console.log(`Customers:    ${results.length}  (${ok.length} completed every step, ${fail.length} failed)`);
  console.log(`Wall clock:   ${wall.toFixed(1)}s`);
  let worst = 0;
  for (const step of ["build", "edit", "premium"] as Step[]) {
    const t = results.map((r) => r.steps[step]).filter((x): x is number => typeof x === "number").sort((a, b) => a - b);
    if (!t.length) continue;
    const pct = (p: number) => t[Math.min(t.length - 1, Math.floor(p * t.length))];
    worst = Math.max(worst, t[t.length - 1]);
    console.log(
      `${step.padEnd(8)} n=${String(t.length).padStart(2)}  p50 ${s(pct(0.5))}  p90 ${s(pct(0.9))}  p95 ${s(pct(0.95))}  max ${s(t[t.length - 1])}` +
      `   (customer wait incl. retries)`,
    );
  }
  console.log(`"High demand" auto-retries (as the UI does): ${busyRetries}`);
  console.log(`Image library: ${libBefore.toLocaleString()} → ${libAfter.toLocaleString()}  (+${(libAfter - libBefore).toLocaleString()} indexed)`);
  if (fail.length) {
    console.log(`\nFailures:`);
    const g = new Map<string, number>();
    for (const f of fail) g.set(f.error!, (g.get(f.error!) ?? 0) + 1);
    for (const [e, n] of g) console.log(`  ${n}×  ${e}`);
  }

  const outFile = new URL(`../loadtest-${STAGE}-links.txt`, import.meta.url);
  writeFileSync(outFile, ok.map((r) => `${r.url}\t${r.business}`).join("\n") + "\n");
  console.log(`\nLive links → loadtest-${STAGE}-links.txt`);
  console.log(`Verdict: ${fail.length === 0 ? "PASS" : "REVIEW"}\n`);
}

await main();
