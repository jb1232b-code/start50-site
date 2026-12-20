import type { CSSProperties } from "react";
import type { GeneratedSite, Theme } from "@/lib/generator/site-schema";
import type { Density, Personality } from "@/lib/generator/personalities";
import { HEADING_FONT, RADIUS, themeVars } from "@/components/generator/templates/shared";

/**
 * Personality → CSS variable tokens, and the shared context every variant reads.
 *
 * A personality supplies the VISUAL LANGUAGE (surface mode, fonts, radius, density)
 * as CSS variables; a variant component supplies the STRUCTURE and reads those
 * variables, so any variant renders correctly under any personality. This is the
 * decoupling that ends the one-layout-per-skin treadmill.
 */

export interface VariantCtx {
  personality: Personality;
  density: Density;
  /** Derived from the personality surface — lets variants pick light/dark treatments. */
  tone: "light" | "dark";
  onNavigate: (href: string) => void;
}

/** Vertical rhythm per density — variants use this so spacing varies with the look. */
export function padY(density: Density): string {
  return density === "compact" ? "py-14 md:py-16" : density === "spacious" ? "py-24 md:py-28" : "py-20 md:py-24";
}

export function toneOf(p: Personality): "light" | "dark" {
  return p.surface === "dark" ? "dark" : "light";
}

/**
 * Root CSS variables for a personality applied over the content theme. Builds on
 * the existing themeVars() and layers the personality's font, radius and surface.
 */
export function personalityVars(p: Personality, theme: Theme): CSSProperties {
  const over = p.surface === "dark" || p.surface === "warm"
    ? { bg: p.baseBg, text: p.baseText }
    : undefined;
  return {
    ...themeVars(theme, over),
    ["--s50-heading" as string]: p.headingFont || HEADING_FONT[theme.font],
    ["--s50-radius" as string]: `${p.radius}px` || RADIUS[theme.radius],
    fontFamily: p.bodyFont,
  };
}

/** A faint surface tint that works on light, warm and dark bases. */
export const faintSurface = "color-mix(in srgb, var(--s50-text) 5%, var(--s50-bg))";
export const hairline = "color-mix(in srgb, var(--s50-text) 12%, transparent)";

export type SiteVariantProps<K> = {
  section: K;
  site: GeneratedSite;
  ctx: VariantCtx;
};
