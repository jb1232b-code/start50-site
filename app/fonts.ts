import { Plus_Jakarta_Sans, Inter, Playfair_Display, Space_Grotesk, Poppins } from "next/font/google";

/**
 * Fonts for the marketing site AND the generated-site renderer.
 *
 * Each family is exposed as a CSS variable so the personality system can point
 * --s50-heading / body at `var(--font-*)`. next/font serves fonts under hashed
 * family names, so referencing a family by its literal name (e.g. 'Fraunces')
 * silently fails — every personality must use the variable, not the name.
 */

export const display = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

export const sans = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

/** Serif display — editorial, luxe, cinematic personalities. */
export const serif = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

/** Modern geometric grotesk — studio personality. */
export const grotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-grotesk",
  display: "swap",
});

/** Rounded, friendly — vivid & playful personalities. */
export const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});
