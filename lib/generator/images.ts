import "server-only";
import type { GeneratedSite, SiteSection } from "./site-schema";

/**
 * Fills a GeneratedSite's image slots with real stock photos, matched to each
 * slot's `query`. Supports Unsplash, Pixabay, or Pexels — whichever key is set
 * (checked in that order). If none is set, the renderer shows a themed gradient.
 *
 * (Stock now; AI-generated imagery can replace this per-site later.)
 */

/** Returns the env value only if it's a real key (not an unfilled PASTE_ placeholder). */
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

/** One stock lookup for a single phrase. Returns a photo URL or null. */
async function searchOne(query: string): Promise<string | null> {
  const q = encodeURIComponent(query);

  const unsplash = realKey("UNSPLASH_ACCESS_KEY");
  if (unsplash) {
    const d = await fetchJson(
      `https://api.unsplash.com/search/photos?per_page=1&orientation=landscape&query=${q}`,
      { Authorization: `Client-ID ${unsplash}` },
    );
    return d?.results?.[0]?.urls?.regular ?? null;
  }

  const pixabay = realKey("PIXABAY_API_KEY");
  if (pixabay) {
    const d = await fetchJson(
      `https://pixabay.com/api/?key=${pixabay}&image_type=photo&orientation=horizontal&per_page=3&safesearch=true&q=${q}`,
    );
    return d?.hits?.[0]?.largeImageURL ?? null;
  }

  const pexels = realKey("PEXELS_API_KEY");
  if (pexels) {
    const d = await fetchJson(
      `https://api.pexels.com/v1/search?orientation=landscape&per_page=1&query=${q}`,
      { Authorization: pexels },
    );
    const s = d?.photos?.[0]?.src;
    return s?.large2x || s?.large || s?.landscape || null;
  }

  return null;
}

/**
 * Progressively broader phrases to try for one slot: the exact query, then the
 * first 3 words, then the first word. A very specific query sometimes returns no
 * result; a broader fallback almost always does — this is why heroes stop falling
 * back to a flat gradient. `extra` adds last-resort generic terms (used for heroes).
 */
function candidates(query: string, extra: string[] = []): string[] {
  const words = query.trim().split(/\s+/).filter(Boolean);
  const out = [query, words.slice(0, 3).join(" "), words[0] ?? query, ...extra];
  return [...new Set(out.map((s) => s.trim()).filter(Boolean))];
}

/** Try each candidate phrase in order; return the first photo found. */
async function imageSearch(queries: string[]): Promise<string | null> {
  for (const q of queries) {
    const url = await searchOne(q);
    if (url) return url;
  }
  return null;
}

function anyProviderConfigured(): boolean {
  return Boolean(realKey("UNSPLASH_ACCESS_KEY") || realKey("PIXABAY_API_KEY") || realKey("PEXELS_API_KEY"));
}

// Generic, always-populated phrases so a hero/header never stays a flat gradient.
const HERO_FALLBACKS = ["modern business interior", "professional workspace", "elegant storefront"];
// Last-resort phrases for non-hero slots so every photo lands something real.
const GENERIC_FALLBACKS = ["professional lifestyle", "modern abstract background", "soft studio texture"];

/** A slot already holding a real url is kept — so a chat edit never re-shuffles
 *  images the owner has already seen; only new/cleared slots get filled. */
function unfilled(url: string | undefined): boolean {
  return !url || !url.trim();
}

function collectImageSlots(site: GeneratedSite): { queries: string[]; set: (url: string) => void }[] {
  const slots: { queries: string[]; set: (url: string) => void }[] = [];
  const add = (img: { query: string; url?: string }, extra: string[]) => {
    if (unfilled(img.url)) {
      slots.push({ queries: candidates(img.query, extra), set: (url) => (img.url = url) });
    }
  };
  for (const page of site.pages) {
    for (const section of page.sections as SiteSection[]) {
      if ((section.kind === "hero" || section.kind === "pageHeader") && section.image) {
        add(section.image, HERO_FALLBACKS);
      } else if (section.kind === "about" && section.image) {
        add(section.image, GENERIC_FALLBACKS);
      } else if (section.kind === "gallery") {
        for (const img of section.images) add(img, GENERIC_FALLBACKS);
      } else if (section.kind === "services") {
        for (const item of section.items) {
          if (item.image) add(item.image, GENERIC_FALLBACKS);
        }
      }
    }
  }
  return slots;
}

/** Hydrate all image slots in parallel. Mutates and returns the same object. */
export async function hydrateImages(site: GeneratedSite): Promise<GeneratedSite> {
  if (!anyProviderConfigured()) return site;
  const slots = collectImageSlots(site);
  await Promise.all(
    slots.map(async (slot) => {
      const url = await imageSearch(slot.queries);
      if (url) slot.set(url);
    }),
  );
  return site;
}
