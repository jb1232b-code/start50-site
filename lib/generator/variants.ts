/**
 * Composable Layout / Component Registry (council layer C) — METADATA.
 *
 * Each entry describes ONE structure-only section variant: its id, the section
 * kind it renders, which personalities it suits, and whether it needs an image.
 * The actual React components are wired in Stage 2 (components/generator/variants/);
 * this registry is what the Design Director selects from, and what guarantees
 * every personality has at least one variant for every section kind.
 *
 * Pure data — safe on client + server, and unit-testable in Node.
 */
import type { PersonalityKey } from "./personalities";
import { PERSONALITY_KEYS } from "./personalities";
import type { SectionKind } from "./site-schema";

/** Slots the Director fills. Section kinds + the two chrome slots (nav, footer). */
export type LayoutSlot = SectionKind | "nav" | "footer";

export interface Variant {
  id: string;
  slot: LayoutSlot;
  label: string;
  /** Personalities this composition looks good under. */
  compatible: PersonalityKey[];
  /** True when the variant is built around a photo (Director notes image budget). */
  needsImage?: boolean;
}

const ALL = [...PERSONALITY_KEYS] as PersonalityKey[];

export const VARIANTS: Variant[] = [
  // ── nav (4) ──
  { id: "nav-standard", slot: "nav", label: "Logo left, links right", compatible: ALL },
  { id: "nav-centered", slot: "nav", label: "Centered logo", compatible: ["editorial", "luxe", "minimal", "cinematic", "corporate"] },
  { id: "nav-pill", slot: "nav", label: "Pill nav bar", compatible: ["vivid", "playful", "minimal", "studio"] },
  { id: "nav-cta", slot: "nav", label: "Links + CTA button", compatible: ["corporate", "studio", "vivid", "playful", "minimal"] },

  // ── hero (12) ──
  { id: "hero-fullbleed", slot: "hero", label: "Full-bleed photo", compatible: ["editorial", "luxe", "cinematic", "corporate"], needsImage: true },
  { id: "hero-split-right", slot: "hero", label: "Text left, image right", compatible: ALL, needsImage: true },
  { id: "hero-split-left", slot: "hero", label: "Image left, text right", compatible: ALL, needsImage: true },
  { id: "hero-centered", slot: "hero", label: "Centered statement", compatible: ["minimal", "editorial", "luxe", "corporate", "cinematic"] },
  { id: "hero-card", slot: "hero", label: "Gradient hero card", compatible: ["vivid", "playful", "minimal"], needsImage: true },
  { id: "hero-banner", slot: "hero", label: "Centered banner", compatible: ["corporate", "studio", "minimal"] },
  { id: "hero-wordmark", slot: "hero", label: "Giant brand wordmark over photo", compatible: ["editorial", "cinematic", "studio", "luxe", "vivid"], needsImage: true },
  { id: "hero-colorblock", slot: "hero", label: "Solid colour stage", compatible: ["vivid", "playful", "corporate", "studio", "minimal"], needsImage: true },
  { id: "hero-halves", slot: "hero", label: "50/50 split screen", compatible: ALL, needsImage: true },
  { id: "hero-triptych", slot: "hero", label: "Statement over a three-panel photo", compatible: ["editorial", "luxe", "minimal", "playful", "vivid"], needsImage: true },
  { id: "hero-arch", slot: "hero", label: "Arched photo window", compatible: ["luxe", "editorial", "minimal", "playful"], needsImage: true },
  { id: "hero-poster", slot: "hero", label: "Photo with a solid message card", compatible: ["editorial", "luxe", "cinematic", "corporate", "minimal"], needsImage: true },

  // ── features (4) ──
  { id: "feat-grid", slot: "features", label: "Icon card grid", compatible: ALL },
  { id: "feat-rows", slot: "features", label: "Icon rows", compatible: ALL },
  { id: "feat-steps", slot: "features", label: "Numbered steps", compatible: ALL },
  { id: "feat-band", slot: "features", label: "Highlight band", compatible: ["corporate", "studio", "vivid", "minimal"] },

  // ── services (5) ──
  { id: "svc-cards", slot: "services", label: "Image cards", compatible: ALL, needsImage: true },
  { id: "svc-rows", slot: "services", label: "Alternating image rows", compatible: ALL, needsImage: true },
  { id: "svc-list", slot: "services", label: "Compact list", compatible: ALL },
  { id: "svc-masonry", slot: "services", label: "Masonry tiles", compatible: ["editorial", "luxe", "cinematic", "vivid"], needsImage: true },
  { id: "svc-pricing", slot: "services", label: "Price table", compatible: ["corporate", "minimal", "studio", "playful"] },

  // ── about (3) ──
  { id: "about-right", slot: "about", label: "Text left, image right", compatible: ALL, needsImage: true },
  { id: "about-left", slot: "about", label: "Image left, text right", compatible: ALL, needsImage: true },
  { id: "about-stacked", slot: "about", label: "Centered stacked", compatible: ["minimal", "editorial", "corporate", "luxe"] },

  // ── gallery (3) ──
  { id: "gal-grid", slot: "gallery", label: "Even grid", compatible: ALL, needsImage: true },
  { id: "gal-masonry", slot: "gallery", label: "Masonry", compatible: ALL, needsImage: true },
  { id: "gal-strip", slot: "gallery", label: "Wide strip", compatible: ["editorial", "cinematic", "luxe", "vivid", "studio"], needsImage: true },

  // ── faq (2) ──
  { id: "faq-accordion", slot: "faq", label: "Accordion", compatible: ALL },
  { id: "faq-twocol", slot: "faq", label: "Two columns", compatible: ALL },

  // ── testimonials (2) ──
  { id: "tst-cards", slot: "testimonials", label: "Quote cards", compatible: ALL },
  { id: "tst-spotlight", slot: "testimonials", label: "Single spotlight", compatible: ALL },

  // ── contact (3) ──
  { id: "ct-split", slot: "contact", label: "Details + form", compatible: ALL },
  { id: "ct-centered", slot: "contact", label: "Centered form", compatible: ALL },
  { id: "ct-mapside", slot: "contact", label: "Map beside form", compatible: ["corporate", "studio", "minimal", "editorial"] },

  // ── cta (3) ──
  { id: "cta-band", slot: "cta", label: "Gradient band", compatible: ALL },
  { id: "cta-split", slot: "cta", label: "Split CTA", compatible: ALL },
  { id: "cta-minimal", slot: "cta", label: "Minimal line", compatible: ["minimal", "editorial", "luxe", "corporate"] },

  // ── footer (3) ──
  { id: "ft-centered", slot: "footer", label: "Centered", compatible: ALL },
  { id: "ft-columns", slot: "footer", label: "Columns", compatible: ALL },
  { id: "ft-minimal", slot: "footer", label: "Minimal", compatible: ["minimal", "editorial", "luxe", "corporate", "cinematic"] },

  // ── pageHeader (3) ──
  { id: "ph-image", slot: "pageHeader", label: "Image banner", compatible: ALL, needsImage: true },
  { id: "ph-overlay", slot: "pageHeader", label: "Overlaid title", compatible: ["editorial", "luxe", "cinematic", "corporate", "studio"], needsImage: true },
  { id: "ph-plain", slot: "pageHeader", label: "Plain title", compatible: ["minimal", "corporate", "studio", "vivid", "playful"] },
];

/** Variants for a slot that suit a given personality (for Director selection). */
export function variantsFor(slot: LayoutSlot, personality: PersonalityKey): Variant[] {
  const matches = VARIANTS.filter((v) => v.slot === slot && v.compatible.includes(personality));
  // Fallback: if nothing matches (shouldn't happen — coverage is asserted below),
  // return every variant for the slot so a section never renders blank.
  return matches.length ? matches : VARIANTS.filter((v) => v.slot === slot);
}

export function variantById(id: string): Variant | undefined {
  return VARIANTS.find((v) => v.id === id);
}

export const LAYOUT_SLOTS: LayoutSlot[] = [
  "nav", "footer", "hero", "pageHeader", "about", "services",
  "features", "gallery", "testimonials", "faq", "contact", "cta",
];

/**
 * Coverage guarantee: every personality must have ≥1 variant for every slot, or
 * the Director could produce a blank section. Returns the missing pairs (empty
 * array = fully covered). Exercised by the Stage-1 unit tests.
 */
export function coverageGaps(): { slot: LayoutSlot; personality: PersonalityKey }[] {
  const gaps: { slot: LayoutSlot; personality: PersonalityKey }[] = [];
  for (const slot of LAYOUT_SLOTS) {
    for (const p of PERSONALITY_KEYS) {
      if (!VARIANTS.some((v) => v.slot === slot && v.compatible.includes(p))) {
        gaps.push({ slot, personality: p });
      }
    }
  }
  return gaps;
}
