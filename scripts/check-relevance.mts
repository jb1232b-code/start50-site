// Image-relevance scorer — the objective "do the images match the business" check.
// Pulls the N most-recent built sites from Supabase, and for each asks Claude Haiku (vision)
// to score the HERO image against the business (0-5) with a one-line reason. Reports per-site
// scores, the mean, and flags anything below 3 with its link — so a 50-build run gets a hard
// relevance number, not a vibe.
//
//   npx tsx scripts/check-relevance.mts --n 50 [--status live|preview|any]

import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import Anthropic from "@anthropic-ai/sdk";

for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}
const arg = (name: string, def: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : def;
};
const N = Math.max(1, parseInt(arg("n", "50"), 10));
const STATUS = arg("status", "any");

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

type Site = { businessName?: string; tagline?: string; publicSlug?: string; pages?: Array<{ sections?: Array<{ kind: string; image?: { url?: string } }> }> };

function heroUrl(site: Site): string | undefined {
  for (const p of site.pages ?? []) for (const s of p.sections ?? []) {
    if ((s.kind === "hero" || s.kind === "pageHeader") && s.image?.url) return s.image.url;
  }
  return undefined;
}
/** Detect the real format from the bytes — some library files are WebP under a .png name. */
function mediaType(buf: Buffer): "image/webp" | "image/jpeg" | "image/png" | "image/gif" {
  if (buf.length > 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (buf[0] === 0x89 && buf[1] === 0x50) return "image/png";
  if (buf[0] === 0xff && buf[1] === 0xd8) return "image/jpeg";
  if (buf.toString("ascii", 0, 3) === "GIF") return "image/gif";
  return "image/webp";
}

async function scoreOne(site: Site): Promise<{ business: string; slug?: string; score: number; reason: string }> {
  const business = `${site.businessName ?? "?"} — ${site.tagline ?? ""}`.trim();
  const url = heroUrl(site);
  if (!url) return { business, slug: site.publicSlug, score: -1, reason: "no hero image" };
  try {
    const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
    let last = "no reply";
    for (let attempt = 0; attempt < 2; attempt++) {
      const msg = await anthropic.messages.create({
        model: "claude-haiku-5-5",
        max_tokens: 500,
        system:
          "You judge whether a website's hero IMAGE visually fits the BUSINESS. Score 0-5: " +
          "5 = clearly, specifically on-theme; 3 = plausibly related; 0 = unrelated/wrong subject " +
          "(e.g. an office/warehouse photo for a food or jewellery brand). Reply ONLY strict JSON: " +
          '{"score":<0-5>,"reason":"<=14 words"}.',
        messages: [{
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: mediaType(buf), data: buf.toString("base64") } },
            { type: "text", text: `BUSINESS: ${business}\nDoes this hero image fit? JSON only.` },
          ],
        }],
      });
      const text = msg.content.filter((b): b is Anthropic.TextBlock => b.type === "text").map((b) => b.text).join("");
      const a = text.indexOf("{"), z = text.lastIndexOf("}");
      if (a !== -1 && z > a) {
        try {
          const j = JSON.parse(text.slice(a, z + 1));
          return { business, slug: site.publicSlug, score: Number(j.score), reason: String(j.reason ?? "") };
        } catch { /* fall through to retry */ }
      }
      last = `unparseable reply (stop=${msg.stop_reason})`;
    }
    return { business, slug: site.publicSlug, score: -1, reason: last };
  } catch (e) {
    return { business, slug: site.publicSlug, score: -1, reason: e instanceof Error ? e.message.slice(0, 90) : "error" };
  }
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) { const i = next++; out[i] = await fn(items[i]); }
  }));
  return out;
}

async function main() {
  let q = sb.from("sites").select("data,status,created_at").order("created_at", { ascending: false }).limit(N);
  if (STATUS !== "any") q = q.eq("status", STATUS);
  const { data, error } = await q;
  if (error) { console.error(error.message); process.exit(1); }
  const sites = (data ?? []).map((r) => (r as { data: Site }).data);
  console.log(`\nScoring hero-image relevance for ${sites.length} site(s)…\n`);

  const scored = await mapLimit(sites, 5, scoreOne);
  const valid = scored.filter((r) => r.score >= 0);
  const flagged = valid.filter((r) => r.score < 3);
  const mean = valid.length ? valid.reduce((a, r) => a + r.score, 0) / valid.length : 0;

  for (const r of scored.slice().sort((a, b) => a.score - b.score)) {
    const tag = r.score < 0 ? "ERR" : r.score < 3 ? "⚠ " : "  ";
    console.log(`${tag} ${r.score < 0 ? "–" : r.score}/5  ${r.business.slice(0, 50).padEnd(50)}  ${r.reason}`);
  }
  console.log(`\n──────────`);
  console.log(`Mean relevance: ${mean.toFixed(2)}/5  over ${valid.length} scored`);
  console.log(`Flagged (<3):   ${flagged.length}`);
  if (flagged.length) {
    console.log(`\nWorst offenders:`);
    for (const r of flagged.sort((a, b) => a.score - b.score).slice(0, 10)) {
      console.log(`  ${r.score}/5  ${r.business.slice(0, 44)}  ${r.slug ? `https://start50.co/s/${r.slug}` : ""}`);
    }
  }
  console.log(`\nVerdict: ${mean >= 4 && flagged.length <= Math.ceil(valid.length * 0.1) ? "PASS" : "REVIEW"}\n`);
}

await main();
