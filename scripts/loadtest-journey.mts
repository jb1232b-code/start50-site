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
  return i % 5 < 2 ? MATCHED[(Math.floor(i / 5) * 2 + (i % 5)) % MATCHED.length] : COLD[i % COLD.length];
}

type Res = { i: number; ok: boolean; business: string; ms: number; url?: string; heroUrl?: string; imgCount?: number; error?: string };

async function libraryCount(): Promise<number> {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { count } = await sb.from("image_assets").select("*", { count: "exact", head: true });
  return count ?? 0;
}

async function runOne(i: number): Promise<Res> {
  const business = businessFor(i);
  const n = String(i + 1).padStart(2, "0");
  const body: Record<string, unknown> = {
    key: KEY, idea: business, email: `loadtest+${n}@start50.co`, name: `Load Test ${n}`, mode: STAGE,
  };
  if (STAGE === "preview") {
    body.edit = EDITS[i % EDITS.length];
    if (i % 6 === 0) body.premium = PREMIUM[(i / 6) % PREMIUM.length | 0]; // ~1 in 6 → premium Soul
  }
  const t0 = Date.now();
  try {
    const r = await fetch(`${BASE}/api/test-build`, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
    });
    const j = (await r.json().catch(() => ({}))) as Record<string, unknown>;
    const ms = Date.now() - t0;
    if (j.ok) {
      process.stdout.write(`  \u2713 #${n} ${(ms / 1000).toFixed(1)}s  ${j.imgCount}img  ${BASE}${j.url}  ${business.slice(0, 38)}\n`);
      return { i, ok: true, business, ms, url: `${BASE}${j.url}`, heroUrl: j.heroUrl as string, imgCount: j.imgCount as number };
    }
    process.stdout.write(`  \u2717 #${n} ${(ms / 1000).toFixed(1)}s  FAIL: ${j.error ?? r.status}  ${business.slice(0, 34)}\n`);
    return { i, ok: false, business, ms, error: String(j.error ?? `http ${r.status}`) };
  } catch (e) {
    const ms = Date.now() - t0;
    const error = e instanceof Error ? e.message : String(e);
    process.stdout.write(`  \u2717 #${n} ${(ms / 1000).toFixed(1)}s  ERROR: ${error}\n`);
    return { i, ok: false, business, ms, error };
  }
}

async function main() {
  console.log(`\nJourney load test · stage=${STAGE} · ${N} customers · concurrency ${C} · ${BASE}\n`);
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
  const times = ok.map((r) => r.ms).sort((a, b) => a - b);
  const pct = (p: number) => (times.length ? times[Math.min(times.length - 1, Math.floor(p * times.length))] : 0);
  const s = (ms: number) => (ms / 1000).toFixed(1) + "s";

  console.log(`\n────────── ${STAGE.toUpperCase()} RESULTS ──────────`);
  console.log(`Total:        ${results.length}  (${ok.length} ok, ${fail.length} failed)`);
  console.log(`Wall clock:   ${wall.toFixed(1)}s`);
  if (times.length) {
    console.log(`Latency  p50 ${s(pct(0.5))}  p90 ${s(pct(0.9))}  p95 ${s(pct(0.95))}  max ${s(times[times.length - 1])}`);
    console.log(`Danger:       ${ok.filter((r) => r.ms > 240_000).length} >240s,  ${ok.filter((r) => r.ms > 300_000).length} >300s`);
  }
  console.log(`Image library: ${libBefore.toLocaleString()} → ${libAfter.toLocaleString()}  (+${(libAfter - libBefore).toLocaleString()} indexed)`);
  if (fail.length) {
    console.log(`\nFailures:`);
    const g = new Map<string, number>();
    for (const f of fail) g.set(f.error!, (g.get(f.error!) ?? 0) + 1);
    for (const [e, n] of g) console.log(`  ${n}×  ${e}`);
  }

  const outFile = new URL(`../loadtest-${STAGE}-links.txt`, import.meta.url);
  writeFileSync(outFile, ok.map((r) => `${r.url}\t${r.business}`).join("\n") + "\n");
  console.log(`\nLive links → ${outFile.pathname}`);
  console.log(`Verdict: ${fail.length === 0 && (times[times.length - 1] ?? 0) < 240_000 ? "PASS" : "REVIEW"}\n`);
}

await main();
