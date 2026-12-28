// Full library seed for Start50, driven by the SAME blueprint registry the builder uses
// (lib/catalog/industries.ts) so the taxonomy can never drift. For every blueprint industry
// it seeds four page-roles (hero/about/service/detail) across a per-role set of markets,
// generating with Higgsfield Muse Image 2.0 (~$0.01/img), storing bytes in the Supabase
// 'site-images' bucket, and indexing each row by industry+role+market+aspect.
//
// Idempotent (skips a slot already present) and concurrent. Run with:
//   NODE_OPTIONS="--conditions=react-server" npx tsx scripts/image-lib-seed-full.mts [--limit N] [--dry]
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { config, higgsfield } from "@higgsfield/client/v2";
import { INDUSTRIES, GENERIC_INDUSTRY } from "../lib/catalog/industries.ts";

// ---- env (never printed) ----
const envTxt = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
for (const line of envTxt.split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2];
}
const { HIGGSFIELD_API_KEY, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
if (!HIGGSFIELD_API_KEY) { console.error("HIGGSFIELD_API_KEY missing"); process.exit(1); }
if (!NEXT_PUBLIC_SUPABASE_URL || !SUPABASE_SECRET_KEY) { console.error("Supabase env missing"); process.exit(1); }

config({ credentials: HIGGSFIELD_API_KEY });
const supabase = createClient(NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const BUCKET = "site-images";
const MODEL = "meta/muse-image-2.0/text-to-image";
const COST = 0.01;
const CONCURRENCY = 5;

const MARKETS: Record<string, { name: string; profile: string }> = {
  SG: { name: "Singapore", profile: "Contemporary urban Singapore setting, tropical light, natural local diversity" },
  IN: { name: "India", profile: "Modern metropolitan Indian setting (Bengaluru/Mumbai/Delhi NCR), natural Indian casting, contemporary materials, no palace/temple/poverty clichés" },
  US: { name: "United States", profile: "Contemporary American urban or suburban setting, diverse adults, region-appropriate spaces, no flags or tourist clichés" },
  TH: { name: "Thailand", profile: "Contemporary Thai setting such as modern Bangkok, tropical daylight, believable interiors, diverse local people, no temple/tourism clichés" },
  ID: { name: "Indonesia", profile: "Modern Indonesian setting (Jakarta/Bandung/Surabaya), tropical greenery, regional architecture, diverse Indonesian residents" },
};

// Per-role market coverage. All roles now span 5 markets so every industry+role has a
// pool of ~5 DISTINCT images — enough to fill a gallery/card row without repeats and give
// cross-site variety. (Was hero 5 / about 3 / service 2 / detail 2 — the thin service/
// detail pools were why galleries repeated once stock ran out.)
const ROLE_MARKETS: Record<string, string[]> = {
  hero: ["SG", "IN", "US", "TH", "ID"],
  about: ["SG", "IN", "US", "TH", "ID"],
  service: ["SG", "IN", "US", "TH", "ID"],
  detail: ["SG", "IN", "US", "TH", "ID"],
};

type RoleSpec = { aspect: string; ratio: string; frame: string; subject: (subs: string[], desc: string) => string };
const ROLE_SPEC: Record<string, RoleSpec> = {
  hero: {
    aspect: "landscape", ratio: "16:9",
    frame: "Wide 16:9 hero establishing shot; focal subject on the right, an uncluttered darker area on the left for a headline overlay; account for a centered mobile crop",
    subject: (s, desc) => `${desc} The overall environment and atmosphere — ${s.slice(0, 2).join(", ")}`,
  },
  about: {
    aspect: "landscape", ratio: "16:9",
    frame: "Warm editorial about-section image, 16:9, natural candid feel",
    subject: (s, desc) => `The people and workspace behind the business — ${desc} ${s.join(", ")}`,
  },
  service: {
    aspect: "landscape", ratio: "4:3",
    frame: "Clean 4:3 service-card image, single clear subject, uncluttered background",
    subject: (s) => `${s[0]} — the core offering, shown in use`,
  },
  detail: {
    aspect: "landscape", ratio: "4:3",
    frame: "Close-up 4:3 detail / texture shot, shallow depth of field",
    subject: (s) => `${s[s.length - 1] ?? s[0]} — a tactile close-up detail`,
  },
};

function buildPrompt(desc: string, subs: string[], role: string, marketCode: string): string {
  const spec = ROLE_SPEC[role];
  const mk = MARKETS[marketCode];
  return `Create one photorealistic image for a ${mk.name} business website. ${spec.subject(subs, desc)}. ${mk.profile}. ${spec.frame}. Original commercial stock photography, authentic natural materials, believable proportions, controlled lighting. No text, logos, readable screens, watermark, collage, duplicated people, distorted anatomy or unsafe actions.`;
}

// For service/detail (the multi-image product/gallery roles) generate one image PER
// blueprint imageSubject so a page gets genuinely DIFFERENT on-theme shots (e.g. a
// jewellery collection shows earrings, a ring, a boutique display — not the same
// offering five times). A couple of market settings per subject add further variety.
const PRODUCT_MARKETS = ["SG", "US"];
function buildProductPrompt(subject: string, desc: string, role: string, marketCode: string): string {
  const mk = MARKETS[marketCode];
  const frame = role === "detail"
    ? "Close-up 4:3 macro detail shot, shallow depth of field, tactile texture, single subject"
    : "Clean 4:3 product image, one clear hero subject, uncluttered background, soft natural light";
  return `Create one photorealistic image for a ${mk.name} business website. ${subject} — for ${desc} ${frame}. ${mk.profile}. Original commercial stock photography, authentic natural materials, believable proportions, controlled lighting. No text, logos, readable screens, watermark, collage, duplicated people, distorted anatomy or unsafe actions.`;
}

// Build the row list from the real registry.
const ALL = [...INDUSTRIES, GENERIC_INDUSTRY];
type Row = { industry: string; role: string; aspect: string; ratio: string; market: string; subjectKey: string; prompt: string };
const ROWS: Row[] = [];
for (const ind of ALL) {
  const subs = ind.imageSubjects.length ? ind.imageSubjects : [ind.description];
  for (const [role, markets] of Object.entries(ROLE_MARKETS)) {
    const spec = ROLE_SPEC[role];
    if (role === "service" || role === "detail") {
      // one distinct, on-theme product shot per imageSubject × a couple of markets
      subs.forEach((sub, i) => {
        for (const market of PRODUCT_MARKETS) {
          ROWS.push({
            industry: ind.id, role, aspect: spec.aspect, ratio: spec.ratio,
            market: `${market}s${i}`, subjectKey: `${ind.id}-${role}-${i}`,
            prompt: buildProductPrompt(sub, ind.description, role, market),
          });
        }
      });
      continue;
    }
    for (const market of markets) {
      ROWS.push({
        industry: ind.id, role, aspect: spec.aspect, ratio: spec.ratio, market,
        subjectKey: `${ind.id}-${role}`,
        prompt: buildPrompt(ind.description, ind.imageSubjects, role, market),
      });
    }
  }
}

const args = process.argv.slice(2);
const dry = args.includes("--dry");
const li = args.indexOf("--limit");
let rows = ROWS;
if (li !== -1) rows = ROWS.slice(0, Number(args[li + 1] || 50));

console.log(`Full seed: ${ALL.length} industries → ${ROWS.length} total rows (running ${rows.length}). Est max ~$${(rows.length * COST).toFixed(2)}.`);
if (dry) {
  const byRole: Record<string, number> = {};
  for (const r of ROWS) byRole[r.role] = (byRole[r.role] || 0) + 1;
  console.log("by role:", JSON.stringify(byRole));
  console.log("sample prompt (interior hero SG):", ROWS.find((r) => r.industry === "interior-design" && r.role === "hero")?.prompt);
  process.exit(0);
}

async function alreadyHave(r: Row): Promise<boolean> {
  const { data } = await supabase.from("image_assets").select("id")
    .eq("industry", r.industry).eq("role", r.role).eq("aspect", r.aspect).eq("market", r.market).limit(1).maybeSingle();
  return Boolean(data?.id);
}

async function generateAndStore(r: Row): Promise<{ ok: boolean; status?: string }> {
  const result: any = await higgsfield.subscribe(MODEL, { input: { prompt: r.prompt, resolution: "2k", aspect_ratio: r.ratio }, withPolling: true });
  if (result?.status !== "completed") return { ok: false, status: result?.status ?? "unknown" };
  const srcUrl = result.images?.[0]?.url;
  if (!srcUrl) return { ok: false, status: "no-url" };
  const res = await fetch(srcUrl);
  if (!res.ok) return { ok: false, status: `download-${res.status}` };
  // Downscale + WebP so stored images are ~150KB, not multi-MB 2k PNGs.
  const raw = Buffer.from(await res.arrayBuffer());
  let buf = raw, ext = "jpg", contentType = "image/jpeg";
  try { buf = await sharp(raw).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 72 }).toBuffer(); ext = "webp"; contentType = "image/webp"; } catch {}
  const path = `${r.subjectKey}/${r.industry}-${r.role}-${r.market}-${randomUUID()}.${ext}`;
  const up = await supabase.storage.from(BUCKET).upload(path, buf, { contentType, upsert: false });
  if (up.error) return { ok: false, status: `upload: ${up.error.message}` };
  const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);
  const ins = await supabase.from("image_assets").insert({
    subject_key: r.subjectKey, query_original: r.prompt.slice(0, 500), tags: [r.industry, r.market, r.role],
    industry: r.industry, role: r.role, market: r.market, aspect: r.aspect,
    source: "higgsfield", model: MODEL, storage_path: path, public_url: pub.publicUrl,
    cost_usd: COST, last_used_at: new Date().toISOString(),
  });
  if (ins.error) return { ok: false, status: `insert: ${ins.error.message}` };
  return { ok: true };
}

async function mapLimit<T>(items: T[], limit: number, fn: (item: T) => Promise<void>): Promise<void> {
  const q = [...items];
  await Promise.all(Array.from({ length: Math.min(limit, q.length) }, async () => {
    while (q.length) { const it = q.shift()!; await fn(it); }
  }));
}

let made = 0, skipped = 0, failed = 0, spent = 0;
await (async () => {
  const { data: b } = await supabase.storage.getBucket(BUCKET);
  if (!b) await supabase.storage.createBucket(BUCKET, { public: true });
  await mapLimit(rows, CONCURRENCY, async (r) => {
    const tag = `${r.industry}/${r.role}/${r.market}`;
    if (await alreadyHave(r)) { skipped++; return; }
    try {
      const out = await generateAndStore(r);
      if (out.ok) { made++; spent += COST; if (made % 10 === 0) console.log(`  …${made} made ($${spent.toFixed(2)})`); }
      else { failed++; console.log(`FAIL ${tag}: ${out.status}`); }
    } catch (e: any) { failed++; console.log(`ERR ${tag}: ${e.message}`); }
  });
  console.log(`\nDone. made=${made} skipped=${skipped} failed=${failed} est_spent=$${spent.toFixed(2)}`);
})();
