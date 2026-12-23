import "server-only";
import type { GeneratedSite, SiteSection } from "./site-schema";
import {
  normalizeSubject, lookupAsset, lookupRolePool, recordReuse, storeAsset, type Aspect,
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
    const ai = await higgsfieldImage(prompt, ratio, true);
    if (ai) {
      return storeAsset(ai.url, subjectKey, {
        queryOriginal: prompt, aspect, role, industry, source: "higgsfield",
        model: ai.model, costUsd: ai.costUsd,
      });
    }
    // premium generation unavailable → fall through to subject/stock below.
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
 * Hydrate all image slots. De-dupes by (subject, aspect) so a subject repeated across
 * the site resolves once, then fans the result to every slot that shares it.
 */
export async function hydrateImages(
  site: GeneratedSite,
  opts: { aiMode?: AiMode; industry?: string; guidance?: string } = {},
): Promise<GeneratedSite> {
  const aiMode = opts.aiMode ?? "auto";
  if (!anyStockConfigured() && !higgsfieldEnabled()) return site; // nothing to resolve with

  // The industry drives the curated library role-lookup. Prefer the explicit value the
  // caller threads in (the resolved blueprint id) — during first-build and chat-edit the
  // Director's `site.design` is attached AFTER hydration, so relying on it alone would
  // silently skip the library and send every hero to stock.
  const industry = opts.industry ?? site.design?.industry.id;
  const slots = collectImageSlots(site);

  // Group slots so identical SINGLE-image subjects (e.g. one hero reused across pages)
  // resolve once — but multi-image sections NEVER merge: every gallery image and every
  // service-card image must get its own distinct photo, even when the model gave them
  // near-identical queries. Merging those was the cause of a gallery/card row showing
  // the same photo repeated (most visible when stock is rate-limited and slots fall back
  // to the industry pool). "detail" = gallery images, "service" = service-card images.
  const groups = new Map<string, Slot[]>();
  let seq = 0;
  for (const slot of slots) {
    const alwaysDistinct = slot.role === "detail" || slot.role === "service";
    const key = alwaysDistinct
      ? `distinct#${seq++}`
      : `${normalizeSubject(slot.query)}|${slot.aspect}|${slot.role}`;
    (groups.get(key) ?? groups.set(key, []).get(key)!).push(slot);
  }
  const groupList = [...groups.values()];

  // Spread DISTINCT curated-library photos across each site's same-role slots, so one
  // website never shows the same hero/service/gallery photo repeated. (A per-slot role
  // lookup can't: concurrent calls all pick the same least-used row.) Each role gets a
  // pool sized to its slot count; group i takes pool[i]. Overflow beyond the pool first
  // tries query-specific stock (below) for extra variety, with a cycled pool fallback.
  const preset = new Map<Slot[], string>();
  const roleFallback = new Map<Slot[], string>();
  if (aiMode === "auto" && industry) {
    const byRole = new Map<string, Slot[][]>();
    for (const g of groupList) {
      (byRole.get(g[0].role) ?? byRole.set(g[0].role, []).get(g[0].role)!).push(g);
    }
    for (const [, roleGroups] of byRole) {
      const pool = await lookupRolePool(industry, roleGroups[0][0].role, roleGroups[0][0].aspect, roleGroups.length);
      if (!pool.length) continue;
      roleGroups.forEach((g, i) => {
        if (i < pool.length) {
          preset.set(g, pool[i].url);
          void recordReuse(pool[i].id);
        } else {
          roleFallback.set(g, pool[i % pool.length].url); // last resort if stock misses
        }
      });
    }
  }

  await mapLimit(groupList, 4, async (group) => {
    const url = preset.get(group)
      ?? (await resolveSubject(group[0], industry, aiMode, opts.guidance))
      ?? roleFallback.get(group)
      ?? null;
    if (url) for (const slot of group) slot.set(url);
  });

  return site;
}
