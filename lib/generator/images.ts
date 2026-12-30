import "server-only";
import type { GeneratedSite, SiteSection } from "./site-schema";
import {
  normalizeSubject, lookupAsset, lookupRolePool, lookupAnyRole, lookupSubcatPool, subcatTag,
  lookupNicheAssets, lookupGenericAssets, recordReuse, storeAsset, type Aspect, type LibraryAsset,
} from "./image-store";
import { higgsfieldImage, higgsfieldEnabled } from "./providers/higgsfield";

/**
 * Fills a GeneratedSite's image slots, cheapest source first:
 *
 *   1. Supabase library  — reuse an image we already have (free).
 *   2. Free stock        — Unsplash / Pixabay / Pexels for ordinary new images.
 *   3. Higgsfield AI      — only when the customer asks for premium/custom imagery
 *                           (aiMode = "premium"), using the dev API.
 *
 * Whatever we fetch from stock or AI is copied into our own library, so the SECOND
 * time any subject is needed it's a free library hit. That's what makes stock rate
 * limits and AI credits both amortize to ~zero as the library warms.
 */

export type AiMode = "auto" | "premium";

// ---------------------------------------------------------------------------
// Free stock providers (unchanged logic, now behind the library).
// ---------------------------------------------------------------------------
function realKey(name: string): string | undefined {
  const v = process.env[name];
  if (!v || v.startsWith("PASTE_")) return undefined;
  return v;
}

async function fetchJson(url: string, headers?: Record<string, string>): Promise<any | null> {
  try {
    const res = await fetch(url, headers ? { headers } : undefined);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/** One stock lookup for a single phrase. Returns a photo URL + which provider, or null. */
async function stockSearchOne(query: string): Promise<{ url: string; source: "unsplash" | "pixabay" | "pexels" } | null> {
  const q = encodeURIComponent(query);

  const unsplash = realKey("UNSPLASH_ACCESS_KEY");
  if (unsplash) {
    const d = await fetchJson(
      `https://api.unsplash.com/search/photos?per_page=1&orientation=landscape&query=${q}`,
      { Authorization: `Client-ID ${unsplash}` },
    );
    const url = d?.results?.[0]?.urls?.regular;
    if (url) return { url, source: "unsplash" };
  }

  const pixabay = realKey("PIXABAY_API_KEY");
  if (pixabay) {
    const d = await fetchJson(
      `https://pixabay.com/api/?key=${pixabay}&image_type=photo&orientation=horizontal&per_page=3&safesearch=true&q=${q}`,
    );
    const url = d?.hits?.[0]?.largeImageURL;
    if (url) return { url, source: "pixabay" };
  }

  const pexels = realKey("PEXELS_API_KEY");
  if (pexels) {
    const d = await fetchJson(
      `https://api.pexels.com/v1/search?orientation=landscape&per_page=1&query=${q}`,
      { Authorization: pexels },
    );
    const s = d?.photos?.[0]?.src;
    const url = s?.large2x || s?.large || s?.landscape;
    if (url) return { url, source: "pexels" };
  }

  return null;
}

function anyStockConfigured(): boolean {
  return Boolean(realKey("UNSPLASH_ACCESS_KEY") || realKey("PIXABAY_API_KEY") || realKey("PEXELS_API_KEY"));
}

/**
 * Progressively broader phrases for one slot: exact query, first 3 words, first word,
 * plus last-resort generics. Capped at 2 live stock attempts to protect rate limits —
 * the library (above) absorbs the rest.
 */
function candidates(query: string, extra: string[]): string[] {
  const words = query.trim().split(/\s+/).filter(Boolean);
  const out = [query, words.slice(0, 3).join(" "), ...extra];
  return [...new Set(out.map((s) => s.trim()).filter(Boolean))];
}

const HERO_FALLBACKS = ["modern business interior", "professional workspace"];
const GENERIC_FALLBACKS = ["professional lifestyle", "soft studio texture"];

// ---------------------------------------------------------------------------
// Slot collection
// ---------------------------------------------------------------------------
type Slot = {
  query: string;
  aspect: Aspect;       // coarse, for library reuse matching
  ratio: string;        // precise provider ratio, for generation
  role: string;         // hero | about | detail | service — the manifest page-role
  extra: string[];      // stock fallback phrases
  set: (url: string) => void;
};

function unfilled(url: string | undefined): boolean {
  return !url || !url.trim();
}

function collectImageSlots(site: GeneratedSite): Slot[] {
  const slots: Slot[] = [];
  const add = (
    img: { query: string; url?: string },
    aspect: Aspect, ratio: string, role: string, extra: string[],
  ) => {
    if (unfilled(img.url)) {
      slots.push({ query: img.query, aspect, ratio, role, extra, set: (url) => (img.url = url) });
    }
  };
  for (const page of site.pages) {
    for (const section of page.sections as SiteSection[]) {
      if ((section.kind === "hero" || section.kind === "pageHeader") && section.image) {
        add(section.image, "landscape", "16:9", "hero", HERO_FALLBACKS);
      } else if (section.kind === "about" && section.image) {
        add(section.image, "landscape", "16:9", "about", GENERIC_FALLBACKS);
      } else if (section.kind === "gallery") {
        for (const img of section.images) add(img, "landscape", "4:3", "detail", GENERIC_FALLBACKS);
      } else if (section.kind === "services") {
        for (const item of section.items) {
          if (item.image) add(item.image, "landscape", "4:3", "service", GENERIC_FALLBACKS);
        }
      }
    }
  }
  return slots;
}

// ---------------------------------------------------------------------------
// The router: resolve one subject, cheapest source first, and cache the result.
// ---------------------------------------------------------------------------
async function resolveSubject(
  slot: Slot, industry: string | undefined, aiMode: AiMode, guidance?: string,
): Promise<string | null> {
  const { query, aspect, ratio, role, extra } = slot;
  const subjectKey = normalizeSubject(query);

  // Premium request → generate with Higgsfield (Soul). When the owner gave guidance
  // (subjects, colours, exclusions like "no people"), fold it into the prompt so the
  // image matches what they asked for, and always generate fresh so the new direction
  // is reflected. Without guidance, reuse a prior AI image for the subject (free).
  // We deliberately DON'T fall back to a cached stock photo — they asked for bespoke.
  if (aiMode === "premium" && higgsfieldEnabled()) {
    // Always a NEW image: reusing a stored one could put a photo on the site twice.
    const prompt = guidance ? `${query}. ${guidance}` : query;
    // Premium runs as its own request (own 300s), so a Soul image gets a longer ceiling.
    const ai = await higgsfieldImage(prompt, ratio, true, 75_000);
    if (ai) {
      return storeAsset(ai.url, subjectKey, {
        queryOriginal: prompt, aspect, role, industry, source: "higgsfield",
        model: ai.model, costUsd: ai.costUsd,
      });
    }
    // Premium generation failed or timed out → NO substitute. The caller keeps the photo
    // that was already there. (This used to fall through to free stock search with generic
    // fallback phrases — "modern business interior" — which put office photos on taquerias
    // and cached them in the library under the business's own subject.)
    return null;
  }

  // Curated library by industry + page-role is assigned up front in hydrateImages (so a
  // site's same-role slots each get a DIFFERENT photo). Here we only resolve what that
  // couldn't cover: an exact prior-subject match, then query-specific stock.

  // Library by exact subject (organically cached stock/AI) — query-specific, so good for
  // the gallery/service overflow slots that want variety.
  const hit = await lookupAsset(subjectKey, aspect);
  if (hit) {
    void recordReuse(hit.id);
    return hit.url;
  }

  // 2. Free stock (capped attempts), cached back into the library under this subject.
  if (anyStockConfigured()) {
    for (const phrase of candidates(query, extra)) {
      const found = await stockSearchOne(phrase);
      if (found) {
        return storeAsset(found.url, subjectKey, {
          queryOriginal: query, aspect, role, industry, source: found.source,
        });
      }
    }
  }

  // 3. Nothing → renderer shows a themed gradient.
  return null;
}

/** The distinct image queries among some slots, in order, capped — what the site itself asks for. */
function distinctQueries(slots: Slot[], cap: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of slots) {
    const key = normalizeSubject(s.query);
    if (!s.query.trim() || seen.has(key)) continue;
    seen.add(key);
    out.push(s.query.trim().slice(0, 160));
    if (out.length >= cap) break;
  }
  return out;
}

/** Tiny concurrency limiter so we never burst dozens of provider calls at once. */
async function mapLimit<T>(items: T[], limit: number, fn: (item: T) => Promise<void>): Promise<void> {
  const queue = [...items];
  const workers = Array.from({ length: Math.min(limit, queue.length) }, async () => {
    while (queue.length) {
      const item = queue.shift()!;
      await fn(item);
    }
  });
  await Promise.all(workers);
}

/**
 * A pool of library images for a role+aspect to fill `need` slots.
 *
 * RELEVANCE FIRST: if the industry has ANY curated images, use ONLY those — never inject
 * off-theme images (general-business = office/coworking photos) into a themed site. When
 * the industry pool is smaller than `need`, the caller cycles it (a repeated *jewellery*
 * photo is far better than a correct-count set that mixes in office photos). The neutral
 * fallbacks are reached ONLY for an industry with no curated images at all (unseeded).
 */
async function libraryPool(
  industry: string | undefined, role: string, aspect: Aspect, need: number, themed = false,
): Promise<{ id: string; url: string }[]> {
  const want = Math.max(need * 2, need + 4); // headroom so cross-site rotation varies
  // "general-business" is office/coworking stock: fine for an unspecific business, wrong
  // for any specific niche that merely failed to classify into a better industry.
  if (industry && !(themed && industry === "general-business")) {
    const pool = await lookupRolePool(industry, role, aspect, want);
    if (pool.length) return pool; // seeded industry → its own photos only (cycled if short)
  }
  // A SPECIFIC niche whose own images could not be produced and whose industry has no
  // generic photos gets NO photo (the renderer paints a themed gradient) rather than an
  // unrelated one: an office shot on a mushroom farm's site is worse than no image.
  if (themed) return [];
  // Unseeded industry → neutral fallbacks (general-business, then any role) so the build
  // still has real photos rather than a gradient.
  const out: { id: string; url: string }[] = [];
  const seen = new Set<string>();
  const add = (rows: { id: string; url: string }[]) => {
    for (const r of rows) if (!seen.has(r.url)) { seen.add(r.url); out.push(r); }
  };
  add(await lookupRolePool("general-business", role, aspect, want));
  if (out.length < need) add(await lookupAnyRole(role, aspect, want));
  return out;
}

/**
 * On-demand: generate up to `count` images for a specific subcategory + role from the
 * business's own image subjects (via Higgsfield Muse), store them tagged to the
 * subcategory, and return them. Best-effort — returns whatever succeeded (possibly none).
 * The first site in a niche pays this once; every future site in that niche reuses them.
 */
async function generateSubcatImages(
  industry: string, subcategory: string, role: string, aspect: Aspect, ratio: string,
  subjects: string[], count: number, timeoutMs?: number,
): Promise<{ id: string; url: string }[]> {
  const out: { id: string; url: string }[] = [];
  // Cycle subjects to fill `count` — repeats produce DIFFERENT photos (the model is
  // stochastic), so 8 generations off 6 subjects still gives 8 varied on-theme shots.
  const chosen = Array.from({ length: Math.max(1, count) }, (_, i) => subjects[i % subjects.length]);
  await mapLimit(chosen, 3, async (subject) => {
    try {
      const ai = await higgsfieldImage(subject, ratio, false, timeoutMs); // Muse — cheap bulk model
      if (!ai) return;
      const url = await storeAsset(ai.url, normalizeSubject(`${subcategory}-${subject}`), {
        queryOriginal: subject, aspect, role, industry,
        tags: [subcatTag(industry, subcategory), industry, role],
        source: "higgsfield", model: ai.model, costUsd: ai.costUsd,
      });
      out.push({ id: "", url });
    } catch { /* best-effort */ }
  });
  return out;
}

/**
 * Generate + cache a whole subcategory's image set (all roles) from the business's own
 * subjects. Run in the BACKGROUND after a build (Next `after()`), so no customer waits:
 * the first site in a niche renders instantly on the generic industry pool, this fills
 * the niche, and every later site in that niche gets the specific images. Idempotent-ish
 * (storeAsset de-dupes by subject) and best-effort — a failure just means it retries next
 * time a site in the niche is built.
 */
export async function backfillSubcategory(
  industry: string, subcategory: string, subjects: string[],
): Promise<void> {
  if (!subjects.length || subcategory === "general" || !higgsfieldEnabled()) return;
  // Deep enough that cycling these across a multi-page site keeps it on-theme throughout.
  const roles: { role: string; ratio: string; count: number }[] = [
    { role: "hero", ratio: "16:9", count: 3 },
    { role: "about", ratio: "16:9", count: 2 },
    { role: "service", ratio: "4:3", count: 8 },
    { role: "detail", ratio: "4:3", count: 8 },
  ];
  for (const r of roles) {
    await generateSubcatImages(industry, subcategory, r.role, "landscape", r.ratio, subjects, r.count);
  }
}

/** One image on the site: where it sits and what it should show. */
type Placed = { img: { query: string; url?: string }; role: string; ratio: string; aspect: Aspect; rank: number; page: number };

/**
 * EVERY image on the site (filled or not), most important first: heroes and page headers,
 * then product/service tiles, then about, then galleries — home page ahead of the others
 * within each group. This order decides who gets a purpose-made image when time is short.
 */
function collectAllImages(site: GeneratedSite): Placed[] {
  const out: Placed[] = [];
  site.pages.forEach((page, pi) => {
    const p = page.path === "/" ? -1 : pi; // home first
    for (const section of page.sections as SiteSection[]) {
      if ((section.kind === "hero" || section.kind === "pageHeader") && section.image) {
        out.push({ img: section.image, role: "hero", ratio: "16:9", aspect: "landscape", rank: 0, page: p });
      } else if (section.kind === "services") {
        for (const item of section.items) if (item.image) out.push({ img: item.image, role: "service", ratio: "4:3", aspect: "landscape", rank: 1, page: p });
      } else if (section.kind === "about" && section.image) {
        out.push({ img: section.image, role: "about", ratio: "16:9", aspect: "landscape", rank: 2, page: p });
      } else if (section.kind === "gallery") {
        for (const img of section.images) out.push({ img, role: "detail", ratio: "4:3", aspect: "landscape", rank: 3, page: p });
      }
    }
  });
  return out.sort((a, b) => a.rank - b.rank || a.page - b.page);
}

/** Content words of an image description (stop-words dropped, crude singular). */
function wordsOf(q: string): Set<string> {
  return new Set(normalizeSubject(q).split("-").filter(Boolean).map((w) => (w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w)));
}

/** How much of what a section asks for does a stored image's description cover? 0..1 */
function coverage(want: Set<string>, have: Set<string>): number {
  if (!want.size) return 0;
  let hit = 0;
  for (const w of want) if (have.has(w)) hit++;
  return hit / want.size;
}

/** The best UNUSED stored image for a section, if it covers at least `min` of the request. */
function bestUnused(p: Placed, assets: LibraryAsset[], used: Set<string>, min: number): LibraryAsset | null {
  const want = wordsOf(p.img.query);
  let best: LibraryAsset | null = null, bestScore = -1;
  for (const a of assets) {
    if (used.has(a.url)) continue;
    const score = coverage(want, wordsOf(a.query)) + (a.role === p.role ? 0.05 : 0); // same page-role breaks ties
    if (score > bestScore) { best = a; bestScore = score; }
  }
  return best && bestScore >= min ? best : null;
}

/**
 * Fill every empty image slot so that
 *   (a) each section shows an image of what ITS text describes, and
 *   (b) no image appears twice anywhere on the site.
 *
 * The content model writes a specific description for every slot ("small round washed-rind
 * cheese on slate"). Previously those were ignored and a niche's handful of role photos was
 * cycled across all tiles — measured: 33 slots but only 10 different images per site, tiles
 * unrelated to their captions. Now, per slot, most important first:
 *   1. MATCH   — an unused image already stored for this niche whose description covers the
 *                slot's request (free, instant);
 *   2. GENERATE— otherwise make one from the slot's own description (standard model while a
 *                customer waits on a build; the premium model for chat edits), stored under
 *                the niche so the library deepens with every site;
 *   3. FALL BACK (only if time or the provider ran out) — the closest UNUSED niche image,
 *                then an unused generic industry image; never a repeat. A slot with nothing
 *                left stays empty and the renderer paints a themed gradient.
 * Generation is bounded (wall-clock budget, per-image timeout, build deadline) so a request
 * can never run past the 300s function cap.
 */
export async function hydrateImages(
  site: GeneratedSite,
  opts: {
    aiMode?: AiMode; industry?: string; subcategory?: string; subjects?: string[]; guidance?: string;
    /** Epoch ms by which in-request image generation must have finished (function-cap safety). */
    deadlineAt?: number;
    /** No classifier result: file this business's images under a niche private to it. */
    deriveNiche?: boolean;
    /** Which model draws new images: "standard" (builds) or "premium" (chat edits). */
    imageTier?: "standard" | "premium";
    /** Generate at most this many images (the most visible slots first); the rest are filled
     *  from the library. Used to build template sample sites inside a fixed image budget. */
    maxGenerate?: number;
  } = {},
): Promise<GeneratedSite> {
  const aiMode = opts.aiMode ?? "auto";
  const industry = opts.industry ?? site.design?.industry.id;
  // The niche travels with the site (set at first build), so a later chat edit or re-hydrate
  // still files and finds this business's images in the same place.
  let subcategory = opts.subcategory ?? site.niche?.subcategory ?? "general";
  let subjects = opts.subjects ?? site.niche?.subjects ?? [];
  const slots = collectImageSlots(site);
  if (!slots.length) return site;

  // The classifier couldn't run (no free slot in a spike): keep this business's images in a
  // niche of its own rather than mixing them into the industry's "general" bucket.
  if (opts.deriveNiche && subcategory === "general") {
    const own = distinctQueries(slots, 8);
    if (own.length) {
      subcategory = `own-${site.slug}`.slice(0, 40);
      subjects = own;
      site.niche = { subcategory, subjects };
    }
  }

  // PREMIUM REQUEST (owner asked in chat for better photos): a fresh premium image per slot.
  if (aiMode === "premium") {
    await mapLimit(slots, 4, async (slot) => {
      const url = await resolveSubject(slot, industry, aiMode, opts.guidance);
      if (url) slot.set(url);
    });
    return site;
  }

  // ── AUTO: a build or a chat edit ────────────────────────────────────────────────────────
  const tier = opts.imageTier ?? "standard";
  const themed = Boolean(industry && subcategory !== "general");
  const all = collectAllImages(site);
  const used = new Set<string>();
  for (const p of all) if (!unfilled(p.img.url)) used.add(p.img.url!);
  const open = all.filter((p) => unfilled(p.img.url));
  const place = (p: Placed, url: string, id?: string) => {
    p.img.url = url;
    used.add(url);
    if (id) void recordReuse(id);
  };

  // 1. MATCH from this niche's stored images. (Chat edits skip this: an image the owner asked
  //    to change should come back as a new, higher-tier image, not another library pick.)
  const nicheAssets = industry ? await lookupNicheAssets(industry, subcategory) : [];
  if (tier === "standard") {
    for (const p of open) {
      const hit = bestUnused(p, nicheAssets, used, 0.5);
      if (hit) place(p, hit.url, hit.id);
    }
  }

  // 2. GENERATE one image per remaining slot, from that slot's own description.
  if (industry && higgsfieldEnabled()) {
    const premium = tier === "premium";
    const BUDGET_MS = premium ? 75_000 : 60_000; // wall-clock ceiling for launching new images
    const PER_IMAGE_MS = premium ? 45_000 : 30_000;
    const started = Date.now();
    const toGenerate = open.filter((p) => unfilled(p.img.url)).slice(0, opts.maxGenerate ?? Infinity);
    // 12 at a time: a typical site's 24 new photos take two rounds, not three.
    await mapLimit(toGenerate, premium ? 5 : 12, async (p) => {
      if (Date.now() - started > BUDGET_MS) return;
      if (opts.deadlineAt && Date.now() + PER_IMAGE_MS > opts.deadlineAt) return;
      const ai = await higgsfieldImage(p.img.query, p.ratio, premium, PER_IMAGE_MS);
      if (!ai) return;
      const url = await storeAsset(ai.url, normalizeSubject(`${subcategory}-${p.img.query}`), {
        queryOriginal: p.img.query, aspect: p.aspect, role: p.role, industry,
        tags: [subcatTag(industry, subcategory), industry, p.role],
        source: "higgsfield", model: ai.model, costUsd: ai.costUsd,
      });
      place(p, url);
    });
  }

  // 3. FALL BACK for anything still empty: closest unused niche image, then an unused generic
  //    industry image of the same page-role, then any unused generic one. Never a repeat, and
  //    never office stock ("general-business") on a specific niche.
  const left = open.filter((p) => unfilled(p.img.url));
  if (left.length && industry) {
    const generic = themed && industry === "general-business" ? [] : await lookupGenericAssets(industry);
    for (const p of left) {
      const pick =
        bestUnused(p, nicheAssets, used, 0) ??
        generic.find((a) => a.role === p.role && !used.has(a.url)) ??
        generic.find((a) => !used.has(a.url));
      if (pick) place(p, pick.url, pick.id);
    }
  }

  return site;
}
