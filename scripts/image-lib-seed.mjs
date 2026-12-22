// Seed / extend the Start50 reusable image library via the Higgsfield dev API.
//
// Generates photoreal hero images per (industry × market), stores the bytes in the
// Supabase 'site-images' bucket, and indexes each row by industry + role + market +
// aspect so the builder serves them. Idempotent: skips a slot already in the library.
//
// Usage (dev server NOT required):
//   node scripts/image-lib-seed.mjs --test          # 1 image, verify the whole path
//   node scripts/image-lib-seed.mjs --limit 25      # the 25-image pilot
//   node scripts/image-lib-seed.mjs                 # all configured rows
//
// Credentials come from .env.local (HIGGSFIELD_API_KEY, SUPABASE). Never logged.
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { config, higgsfield } from "@higgsfield/client/v2";

// ---- load .env.local (KEY=VALUE), without printing any value ----
function loadEnv() {
  const txt = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  for (const line of txt.split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2];
  }
}
loadEnv();

const { HIGGSFIELD_API_KEY, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
if (!HIGGSFIELD_API_KEY) { console.error("HIGGSFIELD_API_KEY missing in .env.local"); process.exit(1); }
if (!NEXT_PUBLIC_SUPABASE_URL || !SUPABASE_SECRET_KEY) { console.error("Supabase env missing"); process.exit(1); }

config({ credentials: HIGGSFIELD_API_KEY });
const supabase = createClient(NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const BUCKET = "site-images";
const MODEL = "meta/muse-image-2.0/text-to-image";
const COST = 0.01;

const STOPWORDS = new Set(["a","an","the","of","with","and","for","in","on","to","at","by","from","photo","image","picture","shot","view","background"]);
function normalizeSubject(q) {
  const words = q.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 1 && !STOPWORDS.has(w));
  return [...new Set(words)].sort().join("-").slice(0, 120) || "generic";
}

const MARKETS = [
  { code: "SG", name: "Singapore", profile: "Contemporary urban Singapore setting with compact modern interiors, tropical light and natural local diversity" },
  { code: "IN", name: "India", profile: "Modern metropolitan Indian setting (Bengaluru, Mumbai or Delhi NCR) with natural Indian casting and contemporary materials, avoiding palace, temple or poverty clichés" },
  { code: "US", name: "United States", profile: "Contemporary American urban or suburban setting with diverse adults and region-appropriate spaces, avoiding flags and tourist clichés" },
  { code: "TH", name: "Thailand", profile: "Contemporary Thai setting such as modern Bangkok, with tropical daylight, believable Thai interiors and diverse local people, avoiding temple and tourism clichés" },
  { code: "ID", name: "Indonesia", profile: "Modern Indonesian setting (Jakarta, Bandung or Surabaya) with tropical greenery, regional architecture and Indonesian, diverse residents" },
];

const INDUSTRIES = [
  { id: "interior-design", label: "interior design and renovation", scene: "Finished contemporary residential living area with warm architectural editorial styling and tactile neutral finishes" },
  { id: "restaurant", label: "restaurant and dining", scene: "Inviting modern restaurant dining room with beautifully plated signature dishes and warm ambient lighting" },
  { id: "cafe", label: "cafe and coffee shop", scene: "Cosy contemporary cafe interior with espresso, fresh pastries and natural daylight" },
  { id: "medical-clinic", label: "general medical clinic", scene: "Clean, calm modern medical clinic consultation and reception space with privacy-conscious generic equipment" },
  { id: "saas-startup", label: "software and SaaS company", scene: "Bright modern software company office with a diverse team collaborating at computers showing no readable interface" },
];

function buildPrompt(ind, market) {
  return `Create one photorealistic image for a ${market.name} ${ind.label} website. ${ind.scene}. ${market.profile}. Wide 16:9 hero composition with the focal subject on the right and an uncluttered, darker area on the left for headline overlay; account for a centered mobile crop. Original commercial stock photography, authentic natural materials, believable proportions and controlled lighting. No text, logos, readable screens, watermark, collage, duplicated people, distorted anatomy or unsafe actions.`;
}

// Build the full row list (industry × market), hero role.
const ROWS = [];
for (const ind of INDUSTRIES) for (const market of MARKETS) {
  ROWS.push({ industry: ind.id, role: "hero", aspect: "landscape", ratio: "16:9", market: market.code,
    subjectKey: normalizeSubject(`${ind.label} ${ind.scene}`), prompt: buildPrompt(ind, market) });
}

const args = process.argv.slice(2);
const testMode = args.includes("--test");
const limitArg = args.indexOf("--limit");
let rows = ROWS;
if (testMode) rows = ROWS.slice(0, 1);
else if (limitArg !== -1) rows = ROWS.slice(0, Number(args[limitArg + 1] || 25));

async function alreadyHave(r) {
  const { data } = await supabase.from("image_assets").select("id")
    .eq("industry", r.industry).eq("role", r.role).eq("aspect", r.aspect).eq("market", r.market).limit(1).maybeSingle();
  return Boolean(data?.id);
}

async function ensureBucket() {
  const { data } = await supabase.storage.getBucket(BUCKET);
  if (!data) await supabase.storage.createBucket(BUCKET, { public: true });
}

async function generateAndStore(r) {
  const result = await higgsfield.subscribe(MODEL, { input: { prompt: r.prompt, resolution: "2k", aspect_ratio: r.ratio }, withPolling: true });
  if (result?.status !== "completed") return { ok: false, status: result?.status ?? "unknown" };
  const srcUrl = result.images?.[0]?.url;
  if (!srcUrl) return { ok: false, status: "no-url" };

  const res = await fetch(srcUrl);
  if (!res.ok) return { ok: false, status: `download-${res.status}` };
  const contentType = res.headers.get("content-type") || "image/jpeg";
  const ext = contentType.includes("png") ? "png" : contentType.includes("webp") ? "webp" : "jpg";
  const buf = Buffer.from(await res.arrayBuffer());
  const path = `${r.subjectKey}/${r.industry}-${r.market}-${r.role}-${crypto.randomUUID()}.${ext}`;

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
  return { ok: true, url: pub.publicUrl };
}

(async () => {
  await ensureBucket();
  let spent = 0, made = 0, skipped = 0, failed = 0;
  console.log(`Seeding ${rows.length} image(s) via ${MODEL} (~$${COST}/image)…`);
  for (const r of rows) {
    const tag = `${r.industry}/${r.market}/${r.role}`.padEnd(32);
    if (await alreadyHave(r)) { console.log(`• ${tag} skip (already in library)`); skipped++; continue; }
    process.stdout.write(`→ ${tag} generating… `);
    try {
      const out = await generateAndStore(r);
      if (out.ok) { spent += COST; made++; console.log(`ok  $${spent.toFixed(2)} spent`); }
      else { failed++; console.log(`FAILED (${out.status})`); }
    } catch (e) { failed++; console.log(`ERROR ${e.message}`); }
  }
  console.log(`\nDone. made=${made} skipped=${skipped} failed=${failed} est_spent=$${spent.toFixed(2)}`);
})();
