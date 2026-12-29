/**
 * Colour themes. A palette recolours the WHOLE site — page background, text, and the two brand
 * colours — where previously a site's own colours only reached small accents and every
 * template sat on one of three backgrounds (cream, white, near-black).
 *
 * Client-safe. Presets are hand-tuned for contrast: body text on background is strong, and
 * `primary` is always deep enough to carry white button text. A custom palette is derived
 * from a single picked colour by paletteFromColor().
 */
export type Palette = {
  id: string;
  name: string;
  background: string;
  text: string;
  primary: string;
  accent: string;
};

const p = (id: string, name: string, background: string, text: string, primary: string, accent: string): Palette =>
  ({ id, name, background, text, primary, accent });

export const PALETTES: Palette[] = [
  // ── light ──
  p("paper", "Paper", "#FFFFFF", "#14161A", "#111827", "#DC2626"),
  p("cloud", "Cloud", "#F3F5F8", "#17202E", "#2563EB", "#0E9F6E"),
  p("sand", "Sand", "#F6EFE3", "#33291A", "#9A6B2F", "#2F6F62"),
  p("blush", "Blush", "#FDEEF2", "#3A1524", "#C2255C", "#B45309"),
  p("rose", "Rose quartz", "#FBE4EA", "#40121F", "#B4234F", "#6D28D9"),
  p("coral", "Coral", "#FFE9E2", "#3E140B", "#D9381E", "#0E7490"),
  p("peach", "Peach", "#FFEEDD", "#3D1F0A", "#D9480F", "#0B7A53"),
  p("apricot", "Apricot", "#FFE3C2", "#3B2100", "#C2410C", "#1D4ED8"),
  p("sunshine", "Sunshine", "#FFF3B8", "#332600", "#A16207", "#C2255C"),
  p("lime", "Lemon lime", "#F0FAC8", "#23300A", "#4D7C0F", "#C2410C"),
  p("pistachio", "Pistachio", "#E6F4D7", "#24331A", "#2F8F3E", "#86198F"),
  p("mint", "Mint", "#DFF7EA", "#0E3324", "#0B7A53", "#C2255C"),
  p("sage", "Sage", "#E9F0E1", "#1F2B18", "#4B6B32", "#A15C07"),
  p("aqua", "Aqua", "#DDF6F9", "#06303A", "#0B7285", "#C2410C"),
  p("sky", "Sky", "#E2EEFF", "#0B2545", "#1C5FD4", "#B45309"),
  p("periwinkle", "Periwinkle", "#E8EAFF", "#1B1F4B", "#4C51D6", "#BE185D"),
  p("lilac", "Lilac", "#EFE6FF", "#2B1552", "#7C3AED", "#B45309"),
  p("orchid", "Orchid", "#FAE4FA", "#3B1140", "#A21CAF", "#0369A1"),
  // ── dark ──
  p("midnight", "Midnight", "#0B1020", "#EEF2FF", "#4C6EF5", "#F59F00"),
  p("ocean", "Deep ocean", "#06262F", "#E6FAFF", "#1098AD", "#F76707"),
  p("forest", "Forest", "#0D2418", "#EAF7EE", "#2F9E44", "#F59F00"),
  p("plum", "Plum", "#1F0F2E", "#F6EEFF", "#9C36B5", "#F06595"),
  p("ember", "Ember", "#1E0F0A", "#FFF1E8", "#E8590C", "#F59F00"),
  p("noir-rose", "Noir rose", "#170C12", "#FFEFF4", "#E64980", "#F08C00"),
  p("graphite", "Graphite lime", "#15181B", "#F1F3F5", "#5C940D", "#1C7ED6"),
  p("espresso", "Espresso", "#1B1410", "#F5EBDD", "#B7791F", "#2F9E6E"),
];

const BY_ID = new Map(PALETTES.map((x) => [x.id, x]));
export function getPalette(id: string | null | undefined): Palette | undefined {
  return id ? BY_ID.get(id) : undefined;
}

/* ── colour maths ─────────────────────────────────────────────────────────── */

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const n = m ? parseInt(m[1], 16) : 0x777777;
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  const l = (max + min) / 2;
  let h = 0;
  if (d) {
    h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  return { h, s: s * 100, l: l * 100 };
}

export function hslToHex(h: number, s: number, l: number): string {
  const S = Math.max(0, Math.min(100, s)) / 100, L = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * L - 1)) * S, hh = (((h % 360) + 360) % 360) / 60, x = c * (1 - Math.abs((hh % 2) - 1));
  const [r, g, b] = hh < 1 ? [c, x, 0] : hh < 2 ? [x, c, 0] : hh < 3 ? [0, c, x] : hh < 4 ? [0, x, c] : hh < 5 ? [x, 0, c] : [c, 0, x];
  const m = L - c / 2;
  const to = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`.toUpperCase();
}

/** Is this background dark (so sections should use their light-on-dark treatment)? */
export function isDarkColor(hex: string): boolean {
  return hexToHsl(hex).l < 42;
}

/**
 * A full palette from ONE picked colour (the colour wheel). The pick becomes the brand
 * colour; the page background is a soft tint of the same hue (or a deep shade of it in dark
 * mode), text is the hue's darkest/lightest shade, and the accent sits across the wheel so
 * the pair reads as a deliberate scheme. Lightness is clamped so white button text stays
 * readable whatever the user clicks.
 */
export function paletteFromColor(hex: string, dark = false): Palette {
  const { h, s } = hexToHsl(hex);
  const sat = Math.max(35, Math.min(88, s));
  const grey = s < 8; // a grey pick gives a neutral scheme, not a tinted one
  const a = (h + 150) % 360;
  return dark
    ? {
        id: "custom", name: "Custom",
        background: hslToHex(h, grey ? 4 : 32, 9),
        text: hslToHex(h, grey ? 4 : 28, 95),
        primary: hslToHex(h, grey ? 6 : sat, 46),
        accent: hslToHex(a, grey ? 8 : 85, 58),
      }
    : {
        id: "custom", name: "Custom",
        background: hslToHex(h, grey ? 5 : Math.min(70, sat), 95.5),
        text: hslToHex(h, grey ? 6 : 38, 12),
        primary: hslToHex(h, grey ? 6 : sat, 38),
        accent: hslToHex(a, grey ? 8 : 72, 36),
      };
}
