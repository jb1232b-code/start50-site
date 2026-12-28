// Load test for the build pipeline — the real pre-advertising gate.
//
// Fires N real generateSite() builds at a target CONCURRENCY and reports success rate,
// latency distribution (p50/p90/p95/max) and how close any build came to Vercel's 300s
// function cap. This exercises the true bottlenecks that simultaneous customers share —
// the Anthropic content call, Higgsfield image generation, and Supabase — not Vercel's
// per-request function layer (each build gets its own function + 300s there).
//
//   NODE_OPTIONS="--conditions=react-server" npx tsx scripts/loadtest-build.mts \
//       --n 20 --c 5 --mode mixed
//
//   --n     total builds to run (default 10)
//   --c     max concurrent builds (default 5)
//   --mode  matched | cold | mixed (default mixed)
//           matched = businesses that map to a seeded niche/industry (fast path, no image gen)
//           cold    = novel businesses with no library match (forces bounded Higgsfield gen)
//           mixed   = alternating, the realistic ad-traffic shape
//
// COSTS REAL MONEY: each build runs an Opus content generation (~$0.2-0.3) and a cold
// build also generates up to ~9 Muse images (~$0.09). Budget ≈ $0.25 × matched + $0.33 ×
// cold. Nothing is published — generated sites are discarded; cold builds do warm their
// niche's image cache (first-build latency is the worst case we want to measure).

import { readFileSync } from "node:fs";
for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const { generateSite } = await import("../lib/generator/generate.ts");

const arg = (name: string, def: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : def;
};
const N = Math.max(1, parseInt(arg("n", "10"), 10));
const C = Math.max(1, parseInt(arg("c", "5"), 10));
const MODE = arg("mode", "mixed") as "matched" | "cold" | "mixed";

// Businesses that map to a seeded niche or industry → fast path, no image generation.
const MATCHED = [
  "specialty coffee roastery and cafe in Melbourne",
  "authentic south indian restaurant, dosa and idli",
  "neapolitan wood-fired pizza restaurant",
  "boutique womenswear fashion store",
  "aircon servicing and repair technician",
  "artisan sourdough bakery",
  "yoga and pilates studio",
  "hair salon and barbershop",
];
// Novel businesses with no library match → forces the bounded on-theme generation path.
const COLD = [
  "artisanal mezcal brand, six small-batch mezcals from Oaxaca sold to the trade",
  "custom neon sign maker for bars and events",
  "competitive axe-throwing venue and bar",
  "vintage typewriter restoration workshop",
  "alpaca wool farm shop selling hand-knitted garments",
  "bespoke terrarium and rare houseplant studio",
  "artisan hot-sauce maker using scotch bonnet peppers",
  "custom mechanical keyboard builder and keycap shop",
  "falconry experience and bird-of-prey centre",
  "handmade Damascus steel chef knife forge",
  "small-batch natural perfume house with botanical notes",
  "restored vintage motorcycle dealership and cafe",
  "artisanal gelato cart with Sicilian pistachio",
  "custom surfboard shaping workshop",
  "heritage letterpress and stationery print studio",
  "specialty mushroom farm selling gourmet and medicinal fungi",
];

function pick(i: number): string {
  if (MODE === "matched") return MATCHED[i % MATCHED.length];
  if (MODE === "cold") return COLD[i % COLD.length];
  return i % 2 === 0 ? MATCHED[(i / 2) % MATCHED.length | 0] : COLD[((i - 1) / 2) % COLD.length | 0];
}

type Result = { i: number; idea: string; ms: number; ok: boolean; error?: string };

async function runOne(i: number): Promise<Result> {
  const idea = pick(i);
  const t0 = Date.now();
  try {
    const site = await generateSite({ idea });
    const ms = Date.now() - t0;
    const pages = site.pages.length;
    const imgs = JSON.stringify(site).match(/"url":"https?:/g)?.length ?? 0;
    process.stdout.write(`  ✓ #${i} ${(ms / 1000).toFixed(1)}s  ${pages}p ${imgs}img  ${idea.slice(0, 44)}\n`);
    return { i, idea, ms, ok: true };
  } catch (e) {
    const ms = Date.now() - t0;
    const error = e instanceof Error ? e.message : String(e);
    process.stdout.write(`  ✗ #${i} ${(ms / 1000).toFixed(1)}s  FAILED: ${error}  ${idea.slice(0, 40)}\n`);
    return { i, idea, ms, ok: false, error };
  }
}

async function main() {
  console.log(`\nLoad test: ${N} builds, concurrency ${C}, mode ${MODE}`);
  console.log(`Vercel function cap = 300s. Watching for builds that approach it.\n`);
  const started = Date.now();
  const results: Result[] = [];
  let next = 0;
  async function worker() {
    while (next < N) {
      const i = next++;
      results.push(await runOne(i));
    }
  }
  await Promise.all(Array.from({ length: Math.min(C, N) }, worker));
  const wall = (Date.now() - started) / 1000;

  const ok = results.filter((r) => r.ok);
  const fail = results.filter((r) => !r.ok);
  const times = ok.map((r) => r.ms).sort((a, b) => a - b);
  const pct = (p: number) => times.length ? times[Math.min(times.length - 1, Math.floor(p * times.length))] : 0;
  const s = (ms: number) => (ms / 1000).toFixed(1) + "s";

  console.log(`\n────────── RESULTS ──────────`);
  console.log(`Total:        ${results.length}  (${ok.length} ok, ${fail.length} failed)`);
  console.log(`Wall clock:   ${wall.toFixed(1)}s for the whole run`);
  if (times.length) {
    console.log(`Latency  p50: ${s(pct(0.5))}   p90: ${s(pct(0.9))}   p95: ${s(pct(0.95))}   max: ${s(times[times.length - 1])}`);
    const near = ok.filter((r) => r.ms > 240_000).length;
    const over = ok.filter((r) => r.ms > 300_000).length;
    console.log(`Danger zone:  ${near} build(s) > 240s,  ${over} build(s) > 300s (would time out on Vercel)`);
  }
  if (fail.length) {
    console.log(`\nFailures:`);
    const grouped = new Map<string, number>();
    for (const f of fail) grouped.set(f.error!, (grouped.get(f.error!) ?? 0) + 1);
    for (const [err, n] of grouped) console.log(`  ${n}×  ${err}`);
  }
  console.log(`─────────────────────────────\n`);
  console.log(`Verdict: ${fail.length === 0 && (times[times.length - 1] ?? 0) < 240_000
    ? "PASS — all builds succeeded with margin under the 300s cap."
    : "REVIEW — see failures / near-cap builds above."}\n`);
}

await main();
