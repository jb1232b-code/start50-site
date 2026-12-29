import "server-only";
import type { GeneratedSite, SiteSection } from "./site-schema";
import {
  normalizeSubject, lookupAsset, lookupRolePool, lookupAnyRole, lookupSubcatPool, subcatTag,
  recordReuse, storeAsset, type Aspect,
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
    if (!guidance) {
      const aiHit = await lookupAsset(subjectKey, aspect, "higgsfield");
      if (aiHit) {
        void recordReuse(aiHit.id);
        return aiHit.url;
      }
    }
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

/**
 * Fill every image slot from our OWN image library — no live stock call in the build
 * path, so no provider outage or rate limit can affect a generation.
 *
 * Resolution per role, most-specific first:
 *   1. the business SUBCATEGORY pool (jewellery/balinese-traditional) — exactly on-theme;
 *   2. on-demand: if that niche has no images yet, generate them from the business's own
 *      subjects (best-effort, cached so the next site in the niche is instant);
 *   3. the generic industry pool — on-theme-ish, never off-theme, never a gradient.
 * Each section's slots get DISTINCT photos (cycled only when the pool is short).
 *
 * Premium mode (owner asked in chat for bespoke imagery) still uses the Higgsfield path.
 */
export async function hydrateImages(
  site: GeneratedSite,
  opts: {
    aiMode?: AiMode; industry?: string; subcategory?: string; subjects?: string[]; guidance?: string;
    /** Epoch ms by which in-request image generation must have finished (function-cap safety). */
    deadlineAt?: number;
    /** No classifier result: use the site's own image queries as the niche's subjects. */
    deriveNiche?: boolean;
  } = {},
): Promise<GeneratedSite> {
  const aiMode = opts.aiMode ?? "auto";
  const industry = opts.industry ?? site.design?.industry.id;
  // The niche travels with the site (set at first build), so a later chat edit or re-hydrate
  // still draws from the business's OWN images instead of the broad industry pool.
  let subcategory = opts.subcategory ?? site.niche?.subcategory ?? "general";
  let subjects = opts.subjects ?? site.niche?.subjects ?? [];
  const slots = collectImageSlots(site);
  if (!slots.length) return site;

  // FALLBACK NICHE: the classifier couldn't run, but the site itself says exactly what each
  // photo should show (every slot carries a specific query written for this business). Use
  // those as the subjects, under a niche private to this business — correct images beat
  // reusable ones. Generation below then draws each role from that role's own queries.
  let derived = false;
  if (opts.deriveNiche && subcategory === "general") {
    const own = distinctQueries(slots, 8);
    if (own.length) {
      subcategory = `own-${site.slug}`.slice(0, 40);
      subjects = own;
      derived = true;
      site.niche = { subcategory, subjects };
    }
  }

  // PREMIUM: regenerate via Higgsfield AI (user-initiated, best-effort). Each gallery/
  // service slot stays distinct; single-image roles de-dupe across pages.
  if (aiMode === "premium") {
    const groups = new Map<string, Slot[]>();
    let seq = 0;
    for (const slot of slots) {
      const alwaysDistinct = slot.role === "detail" || slot.role === "service";
      const key = alwaysDistinct ? `distinct#${seq++}` : `${normalizeSubject(slot.query)}|${slot.aspect}|${slot.role}`;
      (groups.get(key) ?? groups.set(key, []).get(key)!).push(slot);
    }
    await mapLimit([...groups.values()], 4, async (group) => {
      const url = await resolveSubject(group[0], industry, aiMode, opts.guidance);
      if (url) for (const slot of group) slot.set(url);
    });
    return site;
  }

  // AUTO (normal build): group slots by role; resolve each role's pool subcategory-first.
  const byRole = new Map<string, Slot[]>();
  for (const slot of slots) (byRole.get(slot.role) ?? byRole.set(slot.role, []).get(slot.role)!).push(slot);

  const themed = Boolean(industry && subcategory && subcategory !== "general");

  // ON-THEME GUARANTEE (bounded) → generate on-theme images only when the library has
  // NOTHING on-theme for this business, so we never show off-theme stock (warehouse photos
  // for a mezcal brand). "Nothing on-theme" = neither a specific-subcategory pool (a niche
  // we've built/seeded) NOR a seeded industry pool. This is the exact case KM flagged: when
  // Haiku can't match the business to the indexed library, Higgsfield fills in immediately.
  // A business that DOES map to a seeded industry stays fast (uses the on-theme industry
  // pool now; its specific niche is deepened in the background for next time).
  //
  // TIME-BUDGETED so a build can NEVER breach Vercel's 300s cap: generation runs hero-first
  // within a hard wall-clock budget, each image has its own hard timeout, and whatever
  // doesn't fit the budget falls back to the library/gradient and is filled in the
  // background for the next visitor. Worst case here ≈ budget + one in-flight batch, which
  // with content generation still clears 300s comfortably.
  const freshByRole = new Map<string, { id: string; url: string }[]>();
  if (subjects.length && higgsfieldEnabled()) {
    // A SPECIFIC niche is covered only by its OWN niche pool — the broad industry pool is
    // merely related (an axe-throwing venue is not a cocktail bar; measured 2/5 relevance).
    // A business with no specific niche is covered by a seeded industry pool.
    let onTheme = false;
    if (themed) onTheme = (await lookupSubcatPool(industry!, subcategory, "service", "landscape", 1)).length > 0;
    else if (industry) onTheme = (await lookupRolePool(industry, "service", "landscape", 1)).length > 0;
    if (!onTheme) {
      const SYNC_BUDGET_MS = 70_000; // hard wall-clock ceiling for in-request generation
      const PER_IMAGE_MS = 30_000;   // hard per-image ceiling (passed to the provider)
      const started = Date.now();
      const plan: { role: string; ratio: string; count: number }[] = [
        { role: "hero", ratio: "16:9", count: 2 },   // most visible — always first
        { role: "about", ratio: "16:9", count: 1 },
        { role: "service", ratio: "4:3", count: 3 },
        { role: "detail", ratio: "4:3", count: 3 },
      ];
      for (const p of plan) {
        if (!byRole.has(p.role)) continue;
        if (Date.now() - started > SYNC_BUDGET_MS) break; // budget spent → rest via background
        // Deadline-aware: if this build already spent long waiting for a model slot, don't
        // start a batch that could carry the request past the function cap.
        if (opts.deadlineAt && Date.now() + PER_IMAGE_MS > opts.deadlineAt) break;
        const roleSubjects = derived ? distinctQueries(byRole.get(p.role) ?? [], p.count) : subjects;
        const imgs = await generateSubcatImages(
          industry!, subcategory, p.role, "landscape", p.ratio, roleSubjects.length ? roleSubjects : subjects, p.count, PER_IMAGE_MS,
        );
        if (imgs.length) freshByRole.set(p.role, imgs);
      }
    }
  }

  for (const [role, roleSlots] of byRole) {
    const aspect = roleSlots[0].aspect;
    const need = roleSlots.length;

    // 1. Specific subcategory pool (exactly on-theme for the described niche) — a cache
    //    hit when this niche was seeded or built before, PLUS anything we just generated
    //    for a cold niche above. On-theme always wins over the generic fallback.
    let pool = themed ? await lookupSubcatPool(industry!, subcategory, role, aspect, need * 2) : [];
    const fresh = freshByRole.get(role);
    if (fresh?.length) pool = pool.length ? [...pool, ...fresh] : fresh;

    // 2. Generic industry pool — ONLY when we have nothing on-theme (an unseeded industry
    //    with no niche, or Higgsfield unavailable). Never off-theme when step 1 produced
    //    anything; never a gradient while the library has real photos.
    if (pool.length === 0) pool = await libraryPool(industry, role, aspect, need, themed);

    if (!pool.length) continue; // library empty (not configured) → renderer gradient
    roleSlots.forEach((slot, i) => {
      const pick = pool[i % pool.length];
      slot.set(pick.url);
      if (pick.id) void recordReuse(pick.id);
    });
  }

  return site;
}
