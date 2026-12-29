import "server-only";
import sharp from "sharp";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Downscale + re-encode to web-sized WebP before storing. Raw provider images (esp. 2k
 * AI PNGs) are multi-MB; this keeps every stored image ~100-250KB so storage + egress
 * stay lean. On any failure the original bytes are used so a store never fails outright.
 */
async function optimizeForWeb(
  input: Buffer,
): Promise<{ buf: Buffer; ext: string; contentType: string }> {
  try {
    const buf = await sharp(input)
      .rotate()
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 72 })
      .toBuffer();
    return { buf, ext: "webp", contentType: "image/webp" };
  } catch {
    return { buf: input, ext: "jpg", contentType: "image/jpeg" };
  }
}

/**
 * The reusable image library. AI images cost money per generation, so we generate a
 * subject ONCE, store the bytes in our own Supabase Storage bucket, and reuse them for
 * every future site needing the same subject. Images outlive the sites that made them.
 *
 * Degrades gracefully: if Supabase isn't configured, lookups return null and stores
 * return the source URL unchanged, so generation still works (just uncached).
 */

const BUCKET = "site-images";

export type Aspect = "landscape" | "portrait" | "square";

export type AssetMeta = {
  queryOriginal: string;
  tags?: string[];
  industry?: string;
  role?: string;      // hero | service | detail | about | gallery (per manifest page-role)
  market?: string;    // SG | IN | US | TH | ID | GL
  aspect: Aspect;
  width?: number;
  height?: number;
  source: "higgsfield" | "pexels" | "pixabay" | "unsplash";
  model?: string;
  costUsd?: number;
};

function storeConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);
}

const STOPWORDS = new Set([
  "a", "an", "the", "of", "with", "and", "for", "in", "on", "to", "at", "by",
  "from", "photo", "image", "picture", "shot", "view", "background",
]);

/**
 * The reuse key: lowercase, strip punctuation, drop stopwords, de-dupe, sort. So
 * "A photo of a modern living room" and "modern living room photo" collapse to the
 * same key and share one stored image.
 */
export function normalizeSubject(query: string): string {
  const words = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
  return [...new Set(words)].sort().join("-").slice(0, 120) || "generic";
}

/**
 * Find a reusable image for this subject + aspect. Returns a public URL or null.
 * Pass `source` (e.g. "higgsfield") to reuse only images from that provider — used by
 * the premium path so it reuses a prior AI image rather than a cached stock photo.
 */
export async function lookupAsset(
  subjectKey: string, aspect: Aspect, source?: AssetMeta["source"],
): Promise<{ id: string; url: string } | null> {
  if (!storeConfigured()) return null;
  try {
    const admin = createAdminClient();
    let q = admin
      .from("image_assets")
      .select("id, public_url")
      .eq("subject_key", subjectKey)
      .eq("aspect", aspect);
    if (source) q = q.eq("source", source);
    const { data } = await q
      .order("times_reused", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (data?.public_url) return { id: data.id as string, url: data.public_url as string };
  } catch { /* ignore — fall through to generate */ }
  return null;
}

/**
 * Find a curated library image by industry + page-role + aspect (the manifest's taxonomy).
 * This is the PRIMARY lookup for a slot — it serves the seeded industry library even
 * though the slot's free-text query won't match a seeded prompt. Rotates by least-used
 * so one website doesn't repeat the same photo and different sites get variety.
 */
export async function lookupByRole(
  industry: string, role: string, aspect: Aspect,
): Promise<{ id: string; url: string } | null> {
  if (!storeConfigured()) return null;
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("image_assets")
      .select("id, public_url")
      .eq("industry", industry)
      .eq("role", role)
      .eq("aspect", aspect)
      .order("times_reused", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (data?.public_url) return { id: data.id as string, url: data.public_url as string };
  } catch { /* ignore */ }
  return null;
}

/**
 * Fetch up to `limit` DISTINCT library images for industry + role + aspect, least-used
 * first. Used to spread different photos across a single site's same-role slots (e.g. the
 * service cards), so one website never repeats the same role photo — a per-slot lookup
 * can't do this because concurrent calls all see the same least-used row and return it.
 */
export async function lookupRolePool(
  industry: string, role: string, aspect: Aspect, limit: number,
): Promise<{ id: string; url: string }[]> {
  if (!storeConfigured() || limit < 1) return [];
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("image_assets")
      .select("id, public_url, tags, model")
      .eq("industry", industry)
      .eq("role", role)
      .eq("aspect", aspect)
      .not("market", "is", null) // curated library rows carry a market; niche/premium/stock rows don't
      .order("times_reused", { ascending: true })
      .order("id", { ascending: true }) // stable tiebreak so the spread is deterministic
      .limit(Math.max(limit * 2, 40));
    return (data ?? [])
      .filter((d) => d.public_url && isGenericAsset(d as { tags?: string[] | null; model?: string | null }))
      .slice(0, limit)
      .map((d) => ({ id: d.id as string, url: d.public_url as string }));
  } catch {
    return [];
  }
}

/**
 * Is this a GENERIC library image, safe to show on any business in its industry?
 * Images generated for one specific niche (tagged `sub:<industry>:<niche>`) or for one
 * owner's premium request (Soul) are business-specific: they must never surface through the
 * broad industry pool, or one niche's photos appear on another's site (measured under load:
 * a cheese dairy rendered with hot-sauce bottles — both "handmade-crafts").
 */
function isGenericAsset(row: { tags?: string[] | null; model?: string | null }): boolean {
  const tags = (row.tags ?? []).filter((t): t is string => typeof t === "string");
  // Curated library images are always tagged (industry, market, role). UNTAGGED rows are
  // one business's premium (Soul) images or cached stock photos — including stock fetched
  // with a generic fallback phrase, i.e. possibly an office photo filed under a taco query.
  if (!tags.length) return false;
  if (tags.some((t) => t.startsWith("sub:"))) return false;
  if (row.model && row.model.includes("soul")) return false;
  return true;
}

let _nicheCache: { at: number; list: string[] } | null = null;
/**
 * The niches that already have images, as "industry/niche-slug" strings. Given to the
 * classifier so it REUSES an existing slug instead of inventing a near-duplicate
 * ("fine-diamond-gold" vs "diamond-gold-fine"), which would miss the cache and regenerate.
 * Cached in-process for 10 minutes; returns [] on any error.
 */
export async function knownNiches(): Promise<string[]> {
  if (!storeConfigured()) return [];
  if (_nicheCache && Date.now() - _nicheCache.at < 600_000) return _nicheCache.list;
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("image_assets")
      .select("tags")
      .eq("role", "hero")
      .not("tags", "is", null)
      .limit(5000);
    const set = new Set<string>();
    for (const r of (data ?? []) as { tags: string[] | null }[]) {
      for (const t of r.tags ?? []) {
        const m = typeof t === "string" ? t.match(/^sub:([^:]+):(.+)$/) : null;
        // "own-<slug>" niches are private to one business (classifier-fallback builds) — never
        // offered for reuse, or the next cheese shop is filed under someone else's site.
        if (m && !m[2].startsWith("own-")) set.add(`${m[1]}/${m[2]}`);
      }
    }
    _nicheCache = { at: Date.now(), list: [...set].sort() };
    return _nicheCache.list;
  } catch {
    return [];
  }
}

/** The tag that keys an image to a specific business subcategory (the reuse unit). */
export function subcatTag(industry: string, subcategory: string): string {
  return `sub:${industry}:${subcategory}`;
}

/**
 * Distinct images for a specific industry SUBCATEGORY (e.g. jewellery/balinese-traditional),
 * least-used first. This is the PRIMARY lookup for a themed build — it serves images that
 * actually match the niche the customer described, not the generic industry pool.
 */
export async function lookupSubcatPool(
  industry: string, subcategory: string, role: string, aspect: Aspect, limit: number,
): Promise<{ id: string; url: string }[]> {
  if (!storeConfigured() || limit < 1 || subcategory === "general") return [];
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("image_assets")
      .select("id, public_url")
      .eq("role", role)
      .eq("aspect", aspect)
      .contains("tags", [subcatTag(industry, subcategory)])
      .order("times_reused", { ascending: true })
      .order("id", { ascending: true })
      .limit(limit);
    return (data ?? []).filter((d) => d.public_url).map((d) => ({ id: d.id as string, url: d.public_url as string }));
  } catch {
    return [];
  }
}

/**
 * Last-resort pool: distinct images for a role + aspect across ANY industry, least-used
 * first. Guarantees the build always has real photos to fall back to (never a gradient)
 * even for an industry with no curated images yet.
 */
export async function lookupAnyRole(
  role: string, aspect: Aspect, limit: number,
): Promise<{ id: string; url: string }[]> {
  if (!storeConfigured() || limit < 1) return [];
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("image_assets")
      .select("id, public_url, tags, model")
      .eq("role", role)
      .eq("aspect", aspect)
      .order("times_reused", { ascending: true })
      .order("id", { ascending: true })
      .limit(Math.max(limit * 6, 120));
    return (data ?? [])
      .filter((d) => d.public_url && isGenericAsset(d as { tags?: string[] | null; model?: string | null }))
      .slice(0, limit)
      .map((d) => ({ id: d.id as string, url: d.public_url as string }));
  } catch {
    return [];
  }
}

export type LibraryAsset = { id: string; url: string; role: string | null; query: string };

/**
 * Every image stored for one business niche, WITH the description it was made from, so a
 * section can be given the stored image that actually depicts its text. Least-used first.
 */
export async function lookupNicheAssets(industry: string, subcategory: string, limit = 400): Promise<LibraryAsset[]> {
  if (!storeConfigured()) return [];
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("image_assets")
      .select("id, public_url, role, query_original")
      .contains("tags", [subcatTag(industry, subcategory)])
      .order("times_reused", { ascending: true })
      .order("id", { ascending: true })
      .limit(limit);
    return (data ?? []).filter((d) => d.public_url).map((d) => ({
      id: d.id as string, url: d.public_url as string, role: (d.role as string) ?? null, query: (d.query_original as string) ?? "",
    }));
  } catch {
    return [];
  }
}

/** The curated, generic images of an industry across all page roles (fallback only). */
export async function lookupGenericAssets(industry: string, limit = 300): Promise<LibraryAsset[]> {
  if (!storeConfigured()) return [];
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("image_assets")
      .select("id, public_url, role, query_original, tags, model")
      .eq("industry", industry)
      .not("market", "is", null)
      .order("times_reused", { ascending: true })
      .order("id", { ascending: true })
      .limit(limit);
    return (data ?? [])
      .filter((d) => d.public_url && isGenericAsset(d as { tags?: string[] | null; model?: string | null }))
      .map((d) => ({ id: d.id as string, url: d.public_url as string, role: (d.role as string) ?? null, query: (d.query_original as string) ?? "" }));
  } catch {
    return [];
  }
}

/** Note that a stored asset was reused again (for warmth stats + cache eviction later). */
export async function recordReuse(id: string): Promise<void> {
  if (!storeConfigured()) return;
  try {
    const admin = createAdminClient();
    // times_reused = times_reused + 1 via rpc-free read-modify-write is racy but fine here.
    const { data } = await admin.from("image_assets").select("times_reused").eq("id", id).maybeSingle();
    const next = ((data?.times_reused as number) ?? 0) + 1;
    await admin.from("image_assets").update({ times_reused: next, last_used_at: new Date().toISOString() }).eq("id", id);
  } catch { /* non-fatal */ }
}

/**
 * Download the image at `sourceUrl`, store the bytes in our bucket, index it, and return
 * our own public URL. On any failure returns `sourceUrl` so the caller still gets an image
 * (just not cached). `subjectKey` must be normalizeSubject(meta.queryOriginal) or similar.
 */
export async function storeAsset(sourceUrl: string, subjectKey: string, meta: AssetMeta): Promise<string> {
  if (!storeConfigured()) return sourceUrl;
  try {
    const res = await fetch(sourceUrl);
    if (!res.ok) return sourceUrl;
    const { buf, ext, contentType } = await optimizeForWeb(Buffer.from(await res.arrayBuffer()));
    const path = `${subjectKey}/${meta.aspect}-${crypto.randomUUID()}.${ext}`;

    const admin = createAdminClient();
    const up = await admin.storage.from(BUCKET).upload(path, buf, { contentType, upsert: false });
    if (up.error) return sourceUrl;
    const { data: pub } = admin.storage.from(BUCKET).getPublicUrl(path);
    const publicUrl = pub.publicUrl;

    await admin.from("image_assets").insert({
      subject_key: subjectKey,
      query_original: meta.queryOriginal,
      tags: meta.tags ?? [],
      industry: meta.industry ?? null,
      role: meta.role ?? null,
      market: meta.market ?? null,
      aspect: meta.aspect,
      width: meta.width ?? null,
      height: meta.height ?? null,
      source: meta.source,
      model: meta.model ?? null,
      storage_path: path,
      public_url: publicUrl,
      cost_usd: meta.costUsd ?? 0,
      last_used_at: new Date().toISOString(),
    });
    return publicUrl;
  } catch {
    return sourceUrl;
  }
}
