// Captures the gallery screenshot of every template that has a sample site, and uploads it
// to Supabase storage (site-images/template-thumbs/<id>.webp).
//   npx tsx scripts/capture-template-thumbs.mts [--base https://start50.co] [--c 4] [--limit N] [--only industry,industry] [--force]
// Resumable: templates whose screenshot already exists are skipped unless --force. Free to run.

import { readFileSync } from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";
import { createClient } from "@supabase/supabase-js";
for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}
const templates = JSON.parse(readFileSync(new URL("../lib/catalog/templates.generated.json", import.meta.url), "utf8")) as { id: string; industry: string }[];

const arg = (n: string, d = "") => { const i = process.argv.indexOf(`--${n}`); return i !== -1 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };
const BASE = arg("base", "https://start50.co").replace(/\/$/, "");
const C = Math.max(1, parseInt(arg("c", "4"), 10));
const LIMIT = parseInt(arg("limit", "0"), 10) || Infinity;
const ONLY = arg("only").split(",").map((s) => s.trim()).filter(Boolean);
const FORCE = process.argv.includes("--force");
const BUCKET = "site-images", DIR = "template-thumbs";

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const { data: sampleRows } = await sb.from("sites").select("slug:data->>publicSlug").eq("status", "sample").limit(1000);
const ready = new Set(((sampleRows ?? []) as { slug: string }[]).map((r) => r.slug.replace(/^sample-/, "")));

const have = new Set<string>();
if (!FORCE) {
  for (let offset = 0; ; offset += 1000) {
    const { data } = await sb.storage.from(BUCKET).list(DIR, { limit: 1000, offset });
    for (const f of data ?? []) have.add(f.name.replace(/\.webp$/, ""));
    if (!data || data.length < 1000) break;
  }
}
const todo = templates.filter((t) => ready.has(t.industry) && (ONLY.length ? ONLY.includes(t.industry) : true) && !have.has(t.id)).slice(0, LIMIT);
console.log(`\nScreenshots: ${have.size} exist · ${todo.length} to capture · ${ready.size} industries have samples · concurrency ${C}\n`);

const browser = await chromium.launch();
let ok = 0, fail = 0, next = 0;
const started = Date.now();
await Promise.all(Array.from({ length: Math.min(C, todo.length) }, async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  while (next < todo.length) {
    const t = todo[next++];
    try {
      await page.goto(`${BASE}/t/${encodeURIComponent(t.id)}?frame=1`, { waitUntil: "networkidle", timeout: 45_000 });
      await page.waitForTimeout(1500); // entrance animations + background photos
      const png = await page.screenshot({ clip: { x: 0, y: 0, width: 1280, height: 800 } });
      const webp = await sharp(png).resize(640, 400).webp({ quality: 74 }).toBuffer();
      const { error } = await sb.storage.from(BUCKET).upload(`${DIR}/${t.id}.webp`, webp, { contentType: "image/webp", upsert: true });
      if (error) throw new Error(error.message);
      ok++;
      if (ok % 25 === 0 || todo.length <= 40) console.log(`  ✓ ${ok}/${todo.length}  ${t.id}  ${(webp.length / 1024).toFixed(0)}KB`);
    } catch (e) {
      fail++;
      console.log(`  ✗ ${t.id}  ${e instanceof Error ? e.message.slice(0, 90) : e}`);
    }
  }
  await ctx.close();
}));
await browser.close();
console.log(`\nCaptured ${ok}, failed ${fail}, in ${((Date.now() - started) / 60000).toFixed(1)} min.\n`);
