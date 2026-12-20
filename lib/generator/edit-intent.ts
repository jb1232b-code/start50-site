/**
 * Intent-aware editing (council Stage 4).
 *
 * The builder's "Refine by chat" box used to send EVERY instruction to the LLM for
 * a full re-generation. Most refinements don't need that: "give me a different
 * layout" is a structure re-roll (the Director, no AI), "make it more minimal" is a
 * personality swap (no AI). Only genuine content/colour/image changes need the model.
 *
 * classifyEdit() is a rule-based classifier (no LLM call — fast, free, deterministic,
 * like the Director). It routes an instruction to the smallest change that satisfies
 * it; anything it can't confidently handle locally falls through to "content", which
 * the structure-preserving LLM edit (editSite) handles.
 */
import { PERSONALITY_KEYS, type PersonalityKey } from "./personalities";

export type EditIntent =
  | { kind: "layout" }                         // re-roll structure (Director), no AI
  | { kind: "look"; personality: PersonalityKey } // swap personality, no AI
  | { kind: "content" };                        // content/colour/image → LLM edit

/** Descriptor word → personality. Lets "make it elegant" map to Luxe, "darker" to Studio, etc. */
const LOOK_WORDS: Record<string, PersonalityKey> = {
  minimal: "minimal", minimalist: "minimal", simple: "minimal", simpler: "minimal", clean: "minimal", cleaner: "minimal", plain: "minimal",
  elegant: "luxe", luxury: "luxe", luxe: "luxe", premium: "luxe", boutique: "luxe", refined: "luxe", upscale: "luxe", classy: "luxe",
  dark: "studio", darker: "studio", sleek: "studio", "high-contrast": "studio",
  cinematic: "cinematic", moody: "cinematic", dramatic: "cinematic", filmic: "cinematic", atmospheric: "cinematic",
  editorial: "editorial", magazine: "editorial", classic: "editorial", timeless: "editorial",
  vivid: "vivid", bold: "vivid", colourful: "vivid", colorful: "vivid", vibrant: "vivid", energetic: "vivid", punchy: "vivid",
  playful: "playful", fun: "playful", friendly: "playful", cheerful: "playful", quirky: "playful",
  corporate: "corporate", professional: "corporate", trustworthy: "corporate", formal: "corporate",
};

/** Phrases that mean "change the arrangement/structure" → a layout re-roll. */
const LAYOUT_RE =
  /\b(layouts?|structure|rearrange|reorganiz\w*|reorder|restructure|recompose|shuffle|mix it up|different (home\s?page|design|arrangement|structure|layout)|another layout|move the sections|swap the sections|change the (layout|structure|arrangement|order))\b/i;

/** Cues that an instruction is about styling (vs adding content that happens to share a word). */
const STYLE_CUE = /\b(make|look|feel|more|less|style|vibe|theme|turn|try|want|give|keep|go|too)\b/;

export function classifyEdit(instruction: string): EditIntent {
  const t = ` ${instruction.toLowerCase().trim()} `;
  const wordCount = instruction.trim().split(/\s+/).filter(Boolean).length;

  // 1. Structure/layout re-roll.
  if (LAYOUT_RE.test(t)) return { kind: "layout" };

  // 2. Personality named directly (e.g. "make it studio", "go cinematic").
  for (const p of PERSONALITY_KEYS) {
    if (new RegExp(`\\b${p}\\b`, "i").test(t)) return { kind: "look", personality: p };
  }

  // 3. A look descriptor, when the instruction reads as a styling request
  //    (has a style cue, or is a short directive like "more minimal").
  if (STYLE_CUE.test(t) || wordCount <= 4) {
    for (const [word, personality] of Object.entries(LOOK_WORDS)) {
      if (new RegExp(`\\b${word.replace(/[-]/g, "\\$&")}\\b`, "i").test(t)) {
        return { kind: "look", personality };
      }
    }
  }

  // 4. Everything else — content, colour, images, "add a page" — to the LLM edit.
  return { kind: "content" };
}
