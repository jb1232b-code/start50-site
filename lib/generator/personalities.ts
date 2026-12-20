/**
 * Design Personality Registry (council layer B).
 *
 * A "personality" is a VISUAL LANGUAGE — typography, colour relationship, surface
 * mode, radius, density, motion and imagery treatment. It deliberately does NOT
 * own page structure: the same personality can render any compatible layout
 * variant. This is the decoupling that lets a restaurant be cinematic OR minimal
 * OR playful without a bespoke template each time (council §3, §B).
 *
 * The four original skins (editorial, studio, luxe, vivid) become the first four
 * personalities' token sets; minimal, corporate, cinematic and playful are added
 * so the Director can span ≥8 looks by default. Pure data — safe on client+server.
 */

export const PERSONALITY_KEYS = [
  "editorial",
  "studio",
  "luxe",
  "vivid",
  "minimal",
  "corporate",
  "cinematic",
  "playful",
] as const;

export type PersonalityKey = (typeof PERSONALITY_KEYS)[number];

/** Surface mode drives whether the renderer paints a light, dark or warm base. */
export type SurfaceMode = "light" | "dark" | "warm";
/** Default visual density — the Director may still override per site. */
export type Density = "compact" | "comfortable" | "spacious";

export interface Personality {
  key: PersonalityKey;
  name: string;
  blurb: string;
  /** Font stacks the renderer wires into --s50-heading / body. */
  headingFont: string;
  bodyFont: string;
  /** Base corner radius (px) → --s50-radius. */
  radius: number;
  density: Density;
  surface: SurfaceMode;
  /** Forced base bg/text when the personality overrides the content theme (dark/warm). */
  baseBg?: string;
  baseText?: string;
  /** Motion intensity hint for variant animations. */
  motion: "subtle" | "standard" | "energetic";
  /** Imagery treatment hint (used by image-bearing variants). */
  imagery: "photographic" | "duotone" | "bright" | "editorial-crop";
  /** Short description of how colours relate — guidance for content colour choice. */
  colourStrategy: string;
}

// Reference the loaded next/font CSS variables (app/fonts.ts), never literal
// family names — next/font serves under hashed names, so a literal name silently
// falls back to a system font and collapses every personality to one look.
const SANS = "var(--font-display), ui-sans-serif, system-ui, sans-serif";
const SERIF = "var(--font-serif), 'Playfair Display', Georgia, serif";
const GROTESK = "var(--font-grotesk), var(--font-display), ui-sans-serif, sans-serif";
const POPPINS = "var(--font-poppins), var(--font-display), ui-sans-serif, sans-serif";
const INTER = "var(--font-sans), ui-sans-serif, system-ui, sans-serif";

export const PERSONALITIES: Record<PersonalityKey, Personality> = {
  editorial: {
    key: "editorial", name: "Editorial", blurb: "Light, photographic, serif display",
    headingFont: SERIF, bodyFont: INTER, radius: 14, density: "spacious", surface: "light",
    motion: "standard", imagery: "photographic",
    colourStrategy: "A confident primary with a complementary accent that blend well over photos.",
  },
  studio: {
    key: "studio", name: "Studio", blurb: "Dark, modern, high-contrast",
    headingFont: GROTESK, bodyFont: INTER, radius: 14, density: "comfortable", surface: "dark",
    baseBg: "#0b0b12", baseText: "#f4f4f7", motion: "standard", imagery: "duotone",
    colourStrategy: "A vivid accent that glows against a near-black surface.",
  },
  luxe: {
    key: "luxe", name: "Luxe", blurb: "Warm ivory, elegant serif, boutique",
    headingFont: SERIF, bodyFont: INTER, radius: 4, density: "spacious", surface: "warm",
    baseBg: "#f7f3ec", baseText: "#2a2622", motion: "subtle", imagery: "editorial-crop",
    colourStrategy: "Muted, earthy tones with a single refined metallic/jewel accent.",
  },
  vivid: {
    key: "vivid", name: "Vivid", blurb: "Bright, rounded, colour-blocked, energetic",
    headingFont: POPPINS, bodyFont: INTER, radius: 22, density: "comfortable", surface: "light",
    motion: "energetic", imagery: "bright",
    colourStrategy: "Two bold, saturated colours that pop as a gradient and colour blocks.",
  },
  minimal: {
    key: "minimal", name: "Minimal", blurb: "Quiet, lots of whitespace, restrained type",
    headingFont: SANS, bodyFont: INTER, radius: 2, density: "spacious", surface: "light",
    motion: "subtle", imagery: "editorial-crop",
    colourStrategy: "Near-monochrome with one restrained accent; let whitespace carry it.",
  },
  corporate: {
    key: "corporate", name: "Corporate", blurb: "Trustworthy, structured, confident blue-leaning",
    headingFont: SANS, bodyFont: INTER, radius: 8, density: "comfortable", surface: "light",
    motion: "subtle", imagery: "photographic",
    colourStrategy: "A dependable deep primary (often blue/navy) with a clean accent.",
  },
  cinematic: {
    key: "cinematic", name: "Cinematic", blurb: "Moody, full-bleed imagery, dramatic contrast",
    headingFont: SERIF, bodyFont: INTER, radius: 6, density: "spacious", surface: "dark",
    baseBg: "#0c0b0d", baseText: "#efeae4", motion: "standard", imagery: "photographic",
    colourStrategy: "Deep shadow tones lifted by one warm, filmic accent.",
  },
  playful: {
    key: "playful", name: "Playful", blurb: "Friendly, rounded, colourful, approachable",
    headingFont: POPPINS, bodyFont: INTER, radius: 26, density: "comfortable", surface: "light",
    motion: "energetic", imagery: "bright",
    colourStrategy: "Cheerful, high-energy colours with soft rounded shapes.",
  },
};

export function isPersonalityKey(v: string): v is PersonalityKey {
  return (PERSONALITY_KEYS as readonly string[]).includes(v);
}

export function getPersonality(key: string): Personality {
  return isPersonalityKey(key) ? PERSONALITIES[key] : PERSONALITIES.editorial;
}
