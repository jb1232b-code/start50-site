/**
 * AI Design Director (council layer D).
 *
 * Turns a business profile (industry + personality + a slug-derived seed) into a
 * validated WebsiteDesignSpec — the STRUCTURE of the site: which nav, footer and
 * per-section-kind layout variants render, at what density, under which visual
 * personality. It is DETERMINISTIC (seeded by the slug) so:
 *   - re-rendering the same site is stable, and
 *   - two businesses in the same industry get different seeds → different layouts.
 *
 * It is rule-based, not an LLM call, so it adds no token/latency cost (council §9).
 * A fingerprint of the chosen structure feeds the diversity check (council §7):
 * if a new site collides with a recent one, the seed is nudged and re-rolled.
 *
 * Pure — no React, no server-only — so it runs on client + server and is unit-
 * testable in Node.
 */
import type { DesignSpec, GeneratedSite, SectionKind } from "./site-schema";
import type { PersonalityKey } from "./personalities";
import { getPersonality, isPersonalityKey, type Density } from "./personalities";
import { variantsFor, type LayoutSlot } from "./variants";
import { industryById, matchIndustry, type IndustryBlueprint } from "@/lib/catalog/industries";

// ── seeded randomness ──────────────────────────────────────────────────────

/** cyrb53 string hash → 53-bit int. Stable across runs/platforms. */
export function hashString(str: string, seed = 0): number {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

/** mulberry32 PRNG — small, fast, deterministic. Returns [0,1). */
function mulberry32(a: number): () => number {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one item from a list using a PRNG step. */
function pick<T>(rng: () => number, items: T[]): T {
  return items[Math.floor(rng() * items.length) % items.length];
}

// ── inputs ─────────────────────────────────────────────────────────────────

export interface DeriveDesignInput {
  /** Site slug — the base of the deterministic seed. */
  slug: string;
  /** Industry blueprint id. If omitted, falls back to the generic blueprint. */
  industryId?: string;
  /** Force a personality (customer/LLM choice). Otherwise the Director picks one. */
  personality?: string;
  /** Force a page archetype (classic/magazine). Otherwise the Director picks one. */
  archetype?: string;
  /** Section kinds actually present in the site. If omitted, derived from the blueprint. */
  sectionKinds?: SectionKind[];
  /** Whether the site has usable imagery (affects image-hungry variant choice). */
  hasImages?: boolean;
  /** Recent structural fingerprints to avoid colliding with (diversity, §7). */
  recentFingerprints?: string[];
  /** Pin the seed exactly (customer deliberately reuses a design, §7). Skips re-roll. */
  lockSeed?: string;
}

// Slots the Director always decides, plus every section kind that can appear.
const SECTION_KINDS: SectionKind[] = [
  "hero", "pageHeader", "about", "services", "features",
  "gallery", "testimonials", "faq", "contact", "cta",
];

/** Compute the structural fingerprint of a design spec (order-independent per kind). */
export function fingerprintOf(spec: Pick<DesignSpec, "personality" | "layout">): string {
  const sv = Object.entries(spec.layout.sectionVariants)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v}`)
    .join(",");
  return [
    `p=${spec.personality}`,
    `a=${spec.layout.archetype}`,
    `n=${spec.layout.nav}`,
    `f=${spec.layout.footer}`,
    `d=${spec.layout.density}`,
    `s=${sv}`,
  ].join("|");
}

/**
 * Choose a personality: honour a valid override, else seed-pick from the blueprint.
 * The rng step is ALWAYS consumed (even when overriding) so the subsequent nav/
 * footer/section sequence is identical whether or not a personality is forced —
 * i.e. re-deriving with the chosen personality reproduces the no-override design.
 */
function choosePersonality(rng: () => number, bp: IndustryBlueprint, override?: string): PersonalityKey {
  const options = bp.suitablePersonalities.length ? bp.suitablePersonalities : (["editorial"] as PersonalityKey[]);
  const picked = pick(rng, options);
  return override && isPersonalityKey(override) ? override : picked;
}

/**
 * Which whole-page architectures suit each personality — the layer that makes the
 * moods structurally different by DEFAULT, not just recoloured. Each personality is
 * bound to the one or two whole-page languages that fit it, so a studio site comes
 * out side-rail, a cinematic one full-bleed immersive, a vivid one a gallery bento,
 * an editorial one a magazine — without anyone touching the layout switcher.
 *   - magazine  : asymmetric editorial (masthead, 12-col, index lists, pull-quote)
 *   - immersive : full-bleed photography + floating overlay menu + horizontal rail
 *   - siderail  : fixed vertical nav rail, content scrolls in a reading column
 *   - gallery   : bento mosaic of floating rounded image/text tiles
 *   - classic   : the stacked-variant composition (the safe, universal fallback)
 * Picks are seeded; an override still consumes the rng step so the rest of the
 * selection is reproducible.
 */
const KNOWN_ARCHETYPES = ["classic", "magazine", "immersive", "siderail", "gallery"] as const;
export const ARCHETYPES_BY_PERSONALITY: Record<PersonalityKey, string[]> = {
  editorial: ["magazine", "classic"],
  luxe: ["magazine", "siderail"],
  minimal: ["siderail", "classic"],
  corporate: ["classic", "siderail"],
  studio: ["immersive", "siderail"],
  cinematic: ["immersive", "classic"],
  vivid: ["gallery", "immersive"],
  playful: ["gallery", "classic"],
};
function chooseArchetype(rng: () => number, personality: PersonalityKey, override?: string): string {
  const options = ARCHETYPES_BY_PERSONALITY[personality] ?? ["classic"];
  const picked = pick(rng, options);
  return override && (KNOWN_ARCHETYPES as readonly string[]).includes(override) ? override : picked;
}

/** One pass of the selection, from a concrete numeric seed. */
function selectOnce(
  seedNum: number,
  bp: IndustryBlueprint,
  personalityOverride: string | undefined,
  kinds: SectionKind[],
  archetypeOverride?: string,
): { personality: PersonalityKey; layout: DesignSpec["layout"] } {
  const rng = mulberry32(seedNum);
  const personality = choosePersonality(rng, bp, personalityOverride);
  const archetype = chooseArchetype(rng, personality, archetypeOverride);
  const density: Density = getPersonality(personality).density;

  const chooseSlot = (slot: LayoutSlot): string => {
    const options = variantsFor(slot, personality);
    return (options.length ? pick(rng, options) : variantsFor(slot, personality)[0]).id;
  };

  const nav = chooseSlot("nav");
  const footer = chooseSlot("footer");

  const sectionVariants: Record<string, string> = {};
  for (const kind of SECTION_KINDS) {
    if (kinds.includes(kind)) sectionVariants[kind] = chooseSlot(kind);
  }

  return { personality, layout: { archetype, nav, footer, sectionVariants, density } };
}

/**
 * Derive a full DesignSpec deterministically. Re-rolls the seed (bounded) if the
 * result collides with a recent fingerprint, unless the seed is locked.
 */
export function deriveDesign(input: DeriveDesignInput): DesignSpec {
  const bp = input.industryId ? industryById(input.industryId) : industryById("");
  const kinds = input.sectionKinds?.length
    ? input.sectionKinds
    : [...new Set([...bp.requiredSections, ...bp.optionalSections])];
  const recent = new Set(input.recentFingerprints ?? []);
  const modules = bp.recommendedModules;

  const baseSeedStr = input.lockSeed ?? input.slug;
  const MAX_TRIES = 16;

  let chosenSeedStr = baseSeedStr;
  let result = selectOnce(hashString(baseSeedStr), bp, input.personality, kinds, input.archetype);
  let fp = fingerprintOf({ personality: result.personality, layout: result.layout });

  if (!input.lockSeed) {
    let tries = 0;
    while (recent.has(fp) && tries < MAX_TRIES) {
      tries++;
      chosenSeedStr = `${baseSeedStr}#${tries}`;
      result = selectOnce(hashString(chosenSeedStr), bp, input.personality, kinds, input.archetype);
      fp = fingerprintOf({ personality: result.personality, layout: result.layout });
    }
  }

  return {
    industry: { id: bp.id, category: bp.category },
    personality: result.personality,
    layout: result.layout,
    fingerprint: fp,
    seed: chosenSeedStr,
    modules,
  };
}

/**
 * Back-compat resolver used by the renderer. Returns the site's stored design if
 * present; otherwise derives one deterministically from the slug + inferred
 * industry + the section kinds the site actually uses, so legacy rows never break.
 */
export function resolveDesign(site: GeneratedSite, override?: { personality?: string }): DesignSpec {
  if (site.design && !override?.personality) return site.design;

  const kinds = sectionKindsOf(site);
  const bp = matchIndustry(`${site.businessName} ${site.tagline ?? ""} ${site.seo?.description ?? ""}`);
  const derived = deriveDesign({
    slug: site.slug,
    industryId: bp.id,
    personality: override?.personality ?? site.design?.personality,
    sectionKinds: kinds,
    hasImages: true,
  });
  // If a design existed and we're only swapping personality, keep its seed/industry.
  if (site.design && override?.personality) {
    return { ...derived, industry: site.design.industry, seed: site.design.seed };
  }
  return derived;
}

/** The distinct set of section kinds used anywhere in the site. */
export function sectionKindsOf(site: GeneratedSite): SectionKind[] {
  const set = new Set<SectionKind>();
  for (const page of site.pages) for (const s of page.sections) set.add(s.kind);
  return [...set];
}
