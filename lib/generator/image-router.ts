/**
 * Image Router (council layer E) — the deterministic "which image tool, and what
 * prompt" decision layer.
 *
 * Start50 is HYBRID: real photographic subjects (food, people, spaces, products)
 * stay on curated stock (lib/generator/images.ts, Unsplash) because AI photoreal
 * of a business that doesn't exist looks uncanny and would fake a real customer's
 * premises. AI generation is used only for BRAND / ABSTRACT assets — atmospheric
 * hero backgrounds, textures, patterns, logo marks — which look designed and never
 * claim to depict the real business.
 *
 * The router is a rule-based registry (no LLM call to pick a model per asset — the
 * mapping is stable, like the Design Director). It is used two ways:
 *   1. Build time (offline, via the Higgsfield MCP): generate the shared asset
 *      library below from these model choices + prompt recipes.
 *   2. Run time (in the app): map a personality → its pre-generated library asset,
 *      which CSS then tints to the site's brand palette (so one neutral library
 *      serves every colour scheme with no per-site generation).
 *
 * Model ids are real Higgsfield image models (models_explore, 2026-12). Photos are
 * NOT routed here — only brand/abstract assets.
 */

import type { PersonalityKey } from "./personalities";

export type AssetRole = "hero-bg" | "texture" | "pattern" | "logo";

export interface ModelChoice {
  /** Higgsfield model id (models_explore). */
  model: string;
  /** Higgsfield use_case tag (drives `auto` routing and analytics). */
  useCase: string;
  /** Model params to merge into the generation request. */
  params: Record<string, string | number | boolean>;
  /** Default aspect ratio for this role. */
  aspect: string;
}

/**
 * Which Higgsfield model + params suit a brand asset, by role and personality.
 * - Dark, dramatic looks (studio, cinematic) → Soul Cinema (moody, filmic).
 * - Everything else → FLUX.2 (precise, versatile) for backgrounds.
 * - Vector brand assets (logos, patterns) → Recraft V4.1 (logos/icons/vector).
 */
export function routeModel(role: AssetRole, personality: PersonalityKey): ModelChoice {
  const dark = personality === "studio" || personality === "cinematic";

  switch (role) {
    case "hero-bg":
      return dark
        ? { model: "soul_cinematic", useCase: "other", params: { quality: "2k" }, aspect: "16:9" }
        : { model: "flux_2", useCase: "other", params: { resolution: "2k", variant: "flex" }, aspect: "16:9" };
    case "texture":
      // Cheap, fast, stylised — textures are subtle and sit under content.
      return { model: "z_image", useCase: "other", params: {}, aspect: "1:1" };
    case "pattern":
      return { model: "recraft_v4_1", useCase: "ads_social", params: { model_type: "vector", resolution: "1k" }, aspect: "1:1" };
    case "logo":
      // Per-business → needs runtime generation (future; needs a Higgsfield API key).
      return { model: "recraft_v4_1", useCase: "ads_social", params: { model_type: "vector", resolution: "1k" }, aspect: "1:1" };
  }
}

/**
 * Prompt recipe per personality for a brand asset — Claude's art direction encoded.
 * Backgrounds are generated NEUTRAL (monochrome / soft tone) so the renderer can
 * tint them to any site palette via CSS blend; every recipe forbids text, logos,
 * people and recognisable objects so the result is always a safe abstract field.
 */
const NO = "no text, no words, no letters, no logos, no people, no recognisable objects, no watermark";

const HERO_BG_RECIPE: Record<PersonalityKey, string> = {
  editorial: `Soft, elegant abstract background. Warm off-white paper texture with a gentle, airy monochrome gradient and faint organic grain. Refined, editorial, lots of light. ${NO}.`,
  studio: `Dark, moody abstract technology background. Deep near-black with a soft central glow, subtle mesh and fine particles, high contrast, modern. Monochrome so it can be tinted. ${NO}.`,
  luxe: `Refined warm ivory abstract texture. Soft marble or fine art paper with delicate veining and a quiet tonal gradient. Boutique, elegant, understated. ${NO}.`,
  vivid: `Bright energetic abstract gradient field. Bold soft colour blocks and smooth blobs with gentle grain, playful and modern, generated in light neutral tone for tinting. ${NO}.`,
  minimal: `Very subtle off-white abstract background. A barely-there tonal gradient and vast negative space, calm and restrained, almost flat. ${NO}.`,
  corporate: `Clean professional abstract background. Soft geometric monochrome gradient with gentle depth, trustworthy and structured, subtle. ${NO}.`,
  cinematic: `Cinematic filmic abstract background. Dramatic volumetric light through deep shadow, atmospheric haze and fine film grain, moody and rich. ${NO}.`,
  playful: `Cheerful abstract field of soft rounded shapes and gentle blobs, friendly and bouncy, light neutral tone for tinting, smooth. ${NO}.`,
};

export function brandPrompt(role: AssetRole, personality: PersonalityKey): string {
  if (role === "hero-bg") return HERO_BG_RECIPE[personality];
  if (role === "texture") return `Seamless subtle abstract texture, soft grain and faint tonal variation, neutral monochrome, designed to sit under content at low opacity. ${NO}.`;
  return `Minimal abstract geometric brand pattern, simple repeating shapes, flat, clean, single-tone for tinting. ${NO}.`;
}

/**
 * The shared, pre-generated hero-background library: one neutral abstract field per
 * personality, served from /public and tinted to the site palette at runtime. The
 * files are generated offline via the Higgsfield MCP (routeModel + brandPrompt) and
 * committed; resolveHeroBg returns undefined until a personality's asset exists, so
 * the renderer safely falls back to the CSS gradient wash.
 */
export const HERO_BG_LIBRARY: Partial<Record<PersonalityKey, string>> = {
  editorial: "/brand/bg/editorial.webp",
  studio: "/brand/bg/studio.webp",
  luxe: "/brand/bg/luxe.webp",
  vivid: "/brand/bg/vivid.webp",
  minimal: "/brand/bg/minimal.webp",
  corporate: "/brand/bg/corporate.webp",
  cinematic: "/brand/bg/cinematic.webp",
  playful: "/brand/bg/playful.webp",
};

export function resolveHeroBg(personality: PersonalityKey): string | undefined {
  return HERO_BG_LIBRARY[personality];
}

/** The build-time plan: every personality needs one hero background. */
export const BRAND_ASSET_PLAN = (Object.keys(HERO_BG_RECIPE) as PersonalityKey[]).map(
  (personality) => ({ personality, role: "hero-bg" as AssetRole, choice: routeModel("hero-bg", personality), prompt: brandPrompt("hero-bg", personality) }),
);
