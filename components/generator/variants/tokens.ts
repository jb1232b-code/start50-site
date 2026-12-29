import type { CSSProperties } from "react";
import type { GeneratedSite, Theme } from "@/lib/generator/site-schema";
import type { Density, Personality } from "@/lib/generator/personalities";
import { HEADING_FONT, RADIUS, themeVars } from "@/components/generator/templates/shared";
import { isDarkColor, type Palette } from "@/lib/generator/palettes";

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

export function toneOf(p: Personality, palette?: Palette): "light" | "dark" {
  // A chosen colour theme decides light-vs-dark, not the look.
  if (palette) return isDarkColor(palette.background) ? "dark" : "light";
  return p.surface === "dark" ? "dark" : "light";
}

/**
 * A subtle, top-anchored brand wash behind the whole page so sites don't sit on
 * flat white/black. Intensity scales with the personality's bgWash (minimal ≈
 * none, cinematic ≈ rich); dark surfaces get a stronger glow. Returns the gradient
 * layers only (the base colour is composited under them by personalityVars).
 */
export function pageWash(p: Personality, darkOverride?: boolean): string {
  const w = p.bgWash ?? 0;
  if (w <= 0.02) return "";
  const dark = darkOverride ?? p.surface === "dark";
  const k1 = Math.round(w * (dark ? 24 : 13));
  const k2 = Math.round(w * (dark ? 17 : 9));
  return [
    `radial-gradient(130% 55% at 50% -12%, color-mix(in srgb, var(--s50-primary) ${k1}%, transparent), transparent 58%)`,
    `radial-gradient(85% 45% at 88% -5%, color-mix(in srgb, var(--s50-accent) ${k2}%, transparent), transparent 52%)`,
  ].join(", ");
}

/**
 * Root CSS variables for a personality applied over the content theme. Builds on
 * the existing themeVars() and layers the personality's font, radius, surface,
 * heading weight/tracking and a brand background wash.
 */
export function personalityVars(p: Personality, theme: Theme, palette?: Palette): CSSProperties {
  // A colour theme, when chosen, supplies all four colours; the look keeps type, radius,
  // density and motion. Without one, the look's own surface applies as before.
  const colours: Theme = palette ? { ...theme, primary: palette.primary, accent: palette.accent } : theme;
  const over = palette
    ? { bg: palette.background, text: palette.text }
    : p.surface === "dark" || p.surface === "warm"
      ? { bg: p.baseBg, text: p.baseText }
      : undefined;
  const wash = pageWash(p, palette ? isDarkColor(palette.background) : undefined);
  return {
    ...themeVars(colours, over),
    ["--s50-heading" as string]: p.headingFont || HEADING_FONT[theme.font],
    ["--s50-heading-weight" as string]: String(p.headingWeight),
    ["--s50-heading-tracking" as string]: p.headingTracking,
    ["--s50-radius" as string]: `${p.radius}px` || RADIUS[theme.radius],
    fontFamily: p.bodyFont,
    background: wash ? `${wash}, var(--s50-bg)` : "var(--s50-bg)",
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
