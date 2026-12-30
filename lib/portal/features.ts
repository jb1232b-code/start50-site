/* =========================================================================
   The portal's feature catalogue. CLIENT-SAFE (no secrets, no server import).

   ONE list drives both the portal tiles and what the checkout charges, so a
   price shown on a tile can never differ from the price paid. The server
   never trusts a price from the browser: it looks the feature up here.

   Honesty rule: a feature is "buyable" only when it works fully and
   automatically the moment payment clears. Everything else is "soon".
   ========================================================================= */

import { addonById, HOSTING_YEARLY_USD } from "@/lib/content/website-addons";

/** Hosting: the first year is included in the website price; after that it renews yearly. */
export { HOSTING_YEARLY_USD };
/** Days a site stays online after a missed renewal before it is taken offline. */
export const HOSTING_GRACE_DAYS = 14;
/** Days the content is kept after the site goes offline, so renewing restores it. */
export const CONTENT_KEPT_DAYS = 90;
/** A renewal can be paid from this many days before the paid-through date. */
export const RENEW_WINDOW_DAYS = 60;

/** Pages in the standard website, and the most the builder supports with the add-on. */
export const BASE_PAGES = 5;
export const MAX_PAGES = 6;
/** AI edits in one paid pack (used only after the free daily allowance runs out). */
export const EDIT_PACK_SIZE = 50;
/** Free AI edits an owner may run on one site per day. */
export const FREE_EDITS_PER_DAY = 10;

export type Billing = "one_time" | "annual" | "monthly";
export type FeatureGroup = "Your website" | "Domain and email" | "Sell and grow" | "Business setup";

export type BuyableKey = "hosting" | "ai-edits" | "premium-photos" | "extra-page";

export interface Feature {
  key: string;
  name: string;
  /** One line on what it does. */
  blurb: string;
  /** USD. null = priced when it launches (never shown as a number). */
  price: number | null;
  from?: boolean;
  billing: Billing;
  availability: "buyable" | "soon";
  group: FeatureGroup;
}

const addonPrice = (id: string, fallback: number) => addonById(id)?.price ?? fallback;

export const FEATURES: Feature[] = [
  // ── Works today ──────────────────────────────────────────────────────────
  {
    key: "hosting", name: "Hosting and SSL", group: "Your website", availability: "buyable",
    price: HOSTING_YEARLY_USD, billing: "annual",
    blurb: "Keeps your website online at its address, with a secure connection.",
  },
  {
    key: "ai-edits", name: `${EDIT_PACK_SIZE} extra AI edits`, group: "Your website", availability: "buyable",
    price: addonPrice("ai-credits", 10), billing: "one_time",
    blurb: `Keep changing your site by chat after the ${FREE_EDITS_PER_DAY} free edits a day are used. They never expire.`,
  },
  {
    key: "premium-photos", name: "Premium photo upgrade", group: "Your website", availability: "buyable",
    price: 19, billing: "one_time",
    blurb: "Replaces every photo on your site with new, higher-quality images made for your business.",
  },
  {
    key: "extra-page", name: "Additional page", group: "Your website", availability: "buyable",
    price: addonPrice("extra-page", 5), billing: "one_time",
    blurb: `Add a sixth page to your site (the standard website has up to ${BASE_PAGES}).`,
  },

  // ── Not buyable yet ──────────────────────────────────────────────────────
  {
    key: "domain", name: "Your own domain", group: "Domain and email", availability: "soon",
    price: null, billing: "annual",
    blurb: "Search for a name, pay, and it is registered and connected for you. First-year and renewal price shown before you pay.",
  },
  {
    key: "email", name: "Business email", group: "Domain and email", availability: "soon",
    price: null, billing: "annual",
    blurb: "A professional inbox on your own domain.",
  },
  {
    key: "whatsapp", name: "WhatsApp button", group: "Sell and grow", availability: "soon",
    price: addonPrice("whatsapp", 5), billing: "one_time",
    blurb: "One-tap chat to your WhatsApp on every page.",
  },
  {
    key: "advanced-form", name: "Advanced contact form", group: "Sell and grow", availability: "soon",
    price: addonPrice("advanced-form", 9), billing: "one_time",
    blurb: "More fields, routing and spam protection.",
  },
  {
    key: "multilingual", name: "More languages", group: "Sell and grow", availability: "soon",
    price: addonPrice("multilingual", 19), billing: "one_time",
    blurb: "Serve your site in more than one language.",
  },
  {
    key: "seo-enhance", name: "SEO, GEO and AEO", group: "Sell and grow", availability: "soon",
    price: 29.99, from: true, billing: "one_time",
    blurb: "Available today by request from the Products menu on start50.co. Buying it here is coming soon.",
  },
  {
    key: "blog-pack", name: "Blog posts", group: "Sell and grow", availability: "soon",
    price: 10, from: true, billing: "one_time",
    blurb: "Available today by request from the Products menu on start50.co. Buying it here is coming soon.",
  },
  {
    key: "booking", name: "Appointment booking", group: "Sell and grow", availability: "soon",
    price: addonPrice("booking", 29), billing: "one_time",
    blurb: "Let customers book time with you.",
  },
  {
    key: "payment-gateway", name: "Take payments", group: "Sell and grow", availability: "soon",
    price: addonPrice("payment-gateway", 29), billing: "one_time",
    blurb: "Accept payments on your site.",
  },
  {
    key: "chatbot", name: "AI chatbot", group: "Sell and grow", availability: "soon",
    price: null, billing: "monthly",
    blurb: "An assistant that answers your visitors' questions.",
  },
  {
    key: "ecommerce", name: "Online store", group: "Sell and grow", availability: "soon",
    price: null, billing: "one_time",
    blurb: "A real store: cart, checkout and orders.",
  },
  {
    key: "scale-plan", name: "More power and your own database", group: "Sell and grow", availability: "soon",
    price: null, billing: "monthly",
    blurb: "A monthly plan only if your site outgrows simple hosting: more computing power and a separate database.",
  },
  {
    key: "company-sg", name: "Register a company: Singapore", group: "Business setup", availability: "soon",
    price: null, billing: "one_time",
    blurb: "Guided registration with status tracking.",
  },
  {
    key: "company-us", name: "Register a company: USA", group: "Business setup", availability: "soon",
    price: null, billing: "one_time",
    blurb: "Guided registration with status tracking.",
  },
];

export function featureByKey(key: string): Feature | undefined {
  return FEATURES.find((f) => f.key === key);
}

export function isBuyableKey(key: string): key is BuyableKey {
  return featureByKey(key)?.availability === "buyable";
}

/** "US$39 a year" / "US$10 one-time". */
export function priceLabel(f: Feature): string {
  if (f.price == null) return f.billing === "monthly" ? "Monthly plan" : f.billing === "annual" ? "Yearly" : "Priced at launch";
  const amount = `${f.from ? "From " : ""}US$${f.price}`;
  return f.billing === "annual" ? `${amount} a year` : f.billing === "monthly" ? `${amount} a month` : `${amount} one-time`;
}

/* ───────────────────────── hosting dates (pure) ───────────────────────── */

const DAY = 86_400_000;

export function addYears(iso: string, years: number): string {
  const d = new Date(iso);
  d.setUTCFullYear(d.getUTCFullYear() + years);
  return d.toISOString();
}

/**
 * The date hosting is paid through: the first year from the day the site went live, then one
 * more year per renewal. A renewal paid after a lapse runs from the day it was paid, so a
 * customer never pays for time the site was offline.
 */
export function paidThroughFrom(siteCreatedAt: string, renewalsPaidAt: string[]): string {
  let through = addYears(siteCreatedAt, 1);
  for (const at of [...renewalsPaidAt].sort()) {
    through = addYears(new Date(at) > new Date(through) ? at : through, 1);
  }
  return through;
}

export type HostingState = "active" | "due" | "grace" | "offline";

export interface HostingStatus {
  paidThrough: string;
  /** active: paid. due: paid, renewal window open. grace: unpaid but still online. offline: taken down. */
  state: HostingState;
  /** The day the site goes (or went) offline if not renewed. */
  offlineOn: string;
  /** Whole days until the paid-through date (negative once it has passed). */
  daysLeft: number;
}

export function hostingStatus(paidThrough: string, now: Date = new Date()): HostingStatus {
  const through = new Date(paidThrough).getTime();
  const offlineAt = through + HOSTING_GRACE_DAYS * DAY;
  const t = now.getTime();
  const daysLeft = Math.ceil((through - t) / DAY);
  const state: HostingState =
    t > offlineAt ? "offline" : t > through ? "grace" : daysLeft <= RENEW_WINDOW_DAYS ? "due" : "active";
  return { paidThrough, state, offlineOn: new Date(offlineAt).toISOString(), daysLeft };
}

/** What the portal knows about one site's paid features. Built on the server only. */
export interface SiteAccess {
  siteId: string;
  hosting: HostingStatus;
  editCredits: { bought: number; used: number; left: number };
  premiumRuns: { bought: number; used: number; left: number };
  extraPage: boolean;
  maxPages: number;
}
