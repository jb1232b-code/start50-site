/**
 * Start50 generated-site content schema.
 *
 * This is the contract at the heart of the auto-builder:
 *   - The Claude API GENERATES an object of this shape from the customer's idea
 *     + their Quick Launch answers (it produces CONTENT/CONFIG, never code).
 *   - The RENDERER reads this object and paints a template you control, served at
 *     `<slug>.start50.app`.
 *   - A chat EDIT is just Claude returning a new version of this object.
 *
 * Because the template code is ours and the model only fills these typed slots,
 * there is no untrusted-code execution and no per-site deploy — a "site" is one
 * row of JSON. Keep every field here safe to render as data.
 */
import { z } from "zod";

/**
 * Trim a string to `max` chars, preferring a word boundary so copy never ends
 * mid-word. Used by `clamped()` so an over-long field the model writes is
 * tidied to fit instead of failing the entire build.
 */
export function smartTrim(s: string, max: number): string {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  const trimmed = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut;
  return trimmed.replace(/[\s,;:.\-–—]+$/, "").trimEnd();
}

/**
 * A human-readable text field capped at `max`. Unlike a bare `.max()`, an
 * over-long value is truncated to fit (at a word boundary) rather than
 * rejected — so one long sentence from the model never breaks the whole site.
 * Use for prose only; keep structural fields (urls, emails, hex, slugs) strict.
 */
const clamped = (max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" ? smartTrim(v, max) : v),
    z.string().max(max),
  );

/** Palette the renderer maps to CSS variables. Hex only, validated. */
const hex = z.string().regex(/^#([0-9a-fA-F]{6})$/, "must be a #RRGGBB hex colour");

/** A single image slot. `query` lets the renderer pick from a curated/stock set. */
export const imageSchema = z.object({
  query: clamped(120),                 // e.g. "artisan coffee shop interior"
  alt: clamped(160),
  url: z.string().url().optional(),     // filled once an image is chosen/generated
});

export const themeSchema = z.object({
  primary: hex,
  accent: hex,
  background: hex.default("#ffffff"),
  text: hex.default("#0a0a0a"),
  font: z.enum(["sans", "serif", "modern", "playful"]).default("sans"),
  radius: z.enum(["none", "soft", "round"]).default("soft"),
});

/** Section blocks the template knows how to render. Add new kinds here only. */
export const sectionSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("hero"),
    headline: clamped(90),
    subhead: clamped(200),
    ctaLabel: clamped(30),
    ctaHref: z.string().max(200).default("#contact"),
    image: imageSchema.optional(),
  }),
  z.object({
    kind: z.literal("pageHeader"),       // compact hero for interior pages
    title: clamped(80),
    subtitle: clamped(220).optional(),
    image: imageSchema.optional(),
  }),
  z.object({
    kind: z.literal("about"),
    title: clamped(80),
    body: clamped(900),
    image: imageSchema.optional(),
  }),
  z.object({
    kind: z.literal("services"),
    title: clamped(80),
    intro: clamped(300).optional(),
    items: z.array(z.object({
      name: clamped(60),
      description: clamped(240),          // short — shown on the card
      details: clamped(1200).optional(),  // long — shown when a card is opened
      price: clamped(40).optional(),
      icon: clamped(40).optional(),       // accent icon when no image
      image: imageSchema.optional(),      // card + detail photo
    })).min(1).max(8),
  }),
  z.object({
    kind: z.literal("features"),
    title: clamped(80),
    items: z.array(z.object({
      title: clamped(60),
      description: clamped(200),
      icon: clamped(40).optional(),   // string key → mapped to a Lucide icon
    })).min(1).max(8),
  }),
  z.object({
    kind: z.literal("gallery"),
    title: clamped(80),
    images: z.array(imageSchema).min(1).max(12),
  }),
  z.object({
    kind: z.literal("testimonials"),
    title: clamped(80),
    items: z.array(z.object({
      quote: clamped(280),
      author: clamped(60),
      role: clamped(60).optional(),
    })).min(1).max(6),
  }),
  z.object({
    kind: z.literal("faq"),
    title: clamped(80),
    items: z.array(z.object({
      question: clamped(140),
      answer: clamped(500),
    })).min(1).max(10),
  }),
  z.object({
    kind: z.literal("contact"),
    title: clamped(80),
    blurb: clamped(300).optional(),
    email: z.string().email().optional(),
    phone: clamped(40).optional(),
    address: clamped(160).optional(),
    showForm: z.boolean().default(true),
  }),
  z.object({
    kind: z.literal("cta"),
    headline: clamped(90),
    ctaLabel: clamped(30),
    ctaHref: z.string().max(200).default("#contact"),
  }),
]);

export const navItemSchema = z.object({
  label: clamped(30),
  href: z.string().max(200),
});

/**
 * The DESIGN SPEC (council's "WebsiteDesignSpec", layer D output).
 *
 * This block separates *structure* and *visual language* from *content*. The
 * Design Director (lib/generator/design-director.ts) chooses it deterministically
 * from the site's industry + personality + a slug-derived seed, so two businesses
 * in the same industry get genuinely different LAYOUTS (not just colours).
 *
 * It is OPTIONAL on the schema on purpose: sites generated before this engine
 * (live customer rows) have no `design`, and `resolveDesign()` derives one for
 * them at render time. Fields are kept loose (plain strings/ids) so the Director,
 * not Zod, owns semantic validation and old rows never fail to parse.
 */
export const designSpecSchema = z.object({
  industry: z.object({
    id: z.string().max(60),
    category: z.string().max(60),
  }),
  /** Visual language key (see lib/generator/personalities.ts). */
  personality: z.string().max(40),
  /** STRUCTURE — which composition each slot renders in. */
  layout: z.object({
    /** Whole-page architecture: a fundamentally different layout language, not a
     *  recolour. "classic" = top nav + stacked sections; "magazine" = asymmetric
     *  editorial (offset grids, overlapping images, pull-quotes, big display type).
     *  The nav/footer/sectionVariants below apply to the classic archetype. */
    archetype: z.string().max(40).default("classic"),
    nav: z.string().max(60),
    footer: z.string().max(60),
    /** Chosen variant id per section kind (e.g. { hero: "hero-split-right" }). */
    sectionVariants: z.record(z.string().max(40), z.string().max(60)).default({}),
    density: z.enum(["compact", "comfortable", "spacious"]).default("comfortable"),
  }),
  /** Structural hash used to avoid two unrelated sites looking alike (§7). */
  fingerprint: z.string().max(200),
  /** Slug-derived seed; lets a site be re-rolled or deliberately locked/reused. */
  seed: z.string().max(80),
  /** Functional modules in play — mapped to wired/assisted/coming-soon status. */
  modules: z.array(z.string().max(40)).max(24).default([]),
});

/** A single page of the generated site. v1 ships one page; the array allows more. */
export const pageSchema = z.object({
  path: z.string().regex(/^\/[a-z0-9\-\/]*$/).default("/"),
  title: clamped(70),
  sections: z.array(sectionSchema).min(1).max(12),
});

/** The whole generated site — one row of content in the DB. */
export const generatedSiteSchema = z.object({
  schemaVersion: z.literal(1).default(1),
  slug: z.string().regex(/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])?$/, "1–40 chars, a–z 0–9 and hyphens"),
  businessName: clamped(80),
  tagline: clamped(140).optional(),
  /** Optional brand logo (e.g. AI-generated). Shown in the header in place of the
   *  text wordmark when present. */
  logo: z.object({ url: z.string().url(), alt: clamped(80).optional() }).optional(),
  template: z.enum(["classic", "bold", "minimal"]).default("classic"),
  theme: themeSchema,
  nav: z.array(navItemSchema).max(8).default([]),
  pages: z.array(pageSchema).min(1).max(6),
  seo: z.object({
    title: clamped(70),
    description: clamped(180),
  }),
  footer: z.object({
    text: clamped(200).optional(),
    socials: z.array(z.object({
      platform: clamped(30),
      url: z.string().url(),
    })).max(8).default([]),
  }).default({ socials: [] }),
  /** Design spec (structure + personality). Optional for back-compat; derived by
   *  the Design Director when absent. */
  design: designSpecSchema.optional(),
  /** The business's image niche, fixed at first build (machine-owned, never model-written):
   *  the subcategory slug its photos are cached under + what those photos should depict. */
  /** The owner's own social pages (full URL or handle). Owner-entered, never model-written;
   *  an empty entry links to the platform's home page. See lib/generator/social.ts. */
  social: z.object({
    instagram: z.string().max(200).optional(),
    linkedin: z.string().max(200).optional(),
    x: z.string().max(200).optional(),
  }).optional(),
  /** Colour theme chosen by the owner (a preset or one derived from the colour wheel).
   *  Recolours the whole site, overriding both the content theme and the look's surface. */
  palette: z.object({
    id: z.string().max(40),
    name: z.string().max(40),
    background: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    text: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    primary: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  }).optional(),
  niche: z.object({ subcategory: z.string().max(60), subjects: z.array(z.string().max(160)).max(10) }).optional(),
  /** URL slug for the published, publicly-served site (start50.co/s/<publicSlug>).
   *  Assigned at purchase; absent on an unpublished draft. */
  publicSlug: z.string().optional(),
});

export type Theme = z.infer<typeof themeSchema>;
export type SiteSection = z.infer<typeof sectionSchema>;
export type SectionKind = SiteSection["kind"];
export type GeneratedPage = z.infer<typeof pageSchema>;
export type GeneratedSite = z.infer<typeof generatedSiteSchema>;
export type DesignSpec = z.infer<typeof designSpecSchema>;

/**
 * A screenshot / reference / catalogue image the customer uploads for the
 * generator to read. Declared here (client-safe) so both the server generator
 * and the client upload form can share it without importing a server module.
 */
export interface UploadedImage {
  mediaType: "image/png" | "image/jpeg" | "image/webp" | "image/gif";
  data: string; // base64 (no data: prefix)
}

/** Parse + validate model output. Throws on anything that doesn't fit the contract. */
export function parseGeneratedSite(input: unknown): GeneratedSite {
  return generatedSiteSchema.parse(input);
}
