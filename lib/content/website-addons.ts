/**
 * Website packages + add-ons — pricing anchors from the 20 Dec council review.
 * STATUS is deliberately honest (council rule: only activate what we can deliver;
 * never sell a storefront as a real store):
 *   "auto"     — purchasable now; unlocks a capability the builder can do today
 *   "assisted" — purchasable now, but fulfilled with founder help (not automated)
 *   "soon"     — shown as "Coming soon", not purchasable yet
 */
export type AddonStatus = "auto" | "assisted" | "soon";

export interface WebsitePackage {
  id: string;
  name: string;
  price: number; // USD, one-time
  tagline: string;
  highlights: string[];
  assisted?: boolean; // human-assisted tier
}

export interface WebsiteAddon {
  id: string;
  name: string;
  price: number; // USD, "from" when noted
  from?: boolean;
  status: AddonStatus;
  blurb: string;
}

/** Hosting after the included first year, per website, per year (USD). The one place this price is set. */
export const HOSTING_YEARLY_USD = 39;

/** Base scope of the $50 Instant Launch (council-defined). No "unlimited" claims. */
export const INSTANT_LAUNCH_INCLUDES: string[] = [
  "AI-generated responsive website",
  "Up to 5 standard pages",
  `First year of hosting + SSL (then US$${HOSTING_YEARLY_USD} a year)`,
  "Basic SEO setup",
  "Standard contact form",
  "Mobile optimised",
  "Customer dashboard",
  "Limited AI editing allowance",
  "Automated publishing + technical checks",
];

export const PACKAGES: WebsitePackage[] = [
  {
    id: "instant-launch",
    name: "Instant Launch",
    price: 50,
    tagline: "Your business website, live fast.",
    highlights: ["Up to 5 pages", "First year of hosting + SSL", "Chat to refine"],
  },
  {
    id: "business-launch",
    name: "Business Launch",
    price: 99,
    tagline: "More pages and features for a growing business.",
    highlights: ["Everything in Instant", "More pages", "A few add-ons included"],
  },
  {
    id: "business-plus",
    name: "Business Plus",
    price: 149,
    tagline: "Advanced functionality for established businesses.",
    highlights: ["Everything in Business", "Advanced features", "Priority build"],
  },
  {
    id: "professional",
    name: "Professional",
    price: 199,
    tagline: "A human touch — we tailor it with you.",
    highlights: ["Everything in Plus", "Human-assisted customisation", "1:1 refinement"],
    assisted: true,
  },
];

/**
 * Add-ons. Only "auto" items are selectable in the builder today and genuinely
 * unlock a builder capability (page/content/catalogue edits via chat). Everything
 * else is "soon" (Coming soon) or "assisted" (on request) and is shown, priced,
 * but clearly marked so we never over-promise.
 */
export const ADDONS: WebsiteAddon[] = [
  { id: "extra-page", name: "Additional page", price: 5, status: "auto", blurb: "Add another page — we build it into your site straight away." },
  { id: "product-catalogue", name: "Product catalogue", price: 29, status: "auto", blurb: "A browsable products/menu section (display only — not a checkout)." },
  { id: "pro-logo", name: "Professional logo", price: 15, status: "assisted", blurb: "A custom AI-crafted logo mark for your brand." },
  { id: "human-assist", name: "Human-assisted customisation", price: 49, from: true, status: "assisted", blurb: "Want it just-so? We tailor it with you." },
  { id: "whatsapp", name: "WhatsApp button", price: 5, status: "soon", blurb: "One-tap chat-to-WhatsApp on every page." },
  { id: "advanced-form", name: "Advanced contact form", price: 9, status: "soon", blurb: "More fields, routing and spam protection." },
  { id: "ai-credits", name: "Extra AI editing credits", price: 10, status: "soon", blurb: "Keep refining past your free allowance." },
  { id: "design-custom", name: "Design customisation", price: 19, status: "soon", blurb: "Fine-tune the look beyond the standard styles." },
  { id: "multilingual", name: "Multilingual support", price: 19, status: "soon", blurb: "Serve your site in more than one language." },
  { id: "seo-enhance", name: "SEO enhancement", price: 19, status: "soon", blurb: "Deeper on-page SEO and metadata." },
  { id: "blog-pack", name: "Blog content package", price: 29, status: "soon", blurb: "A set of written, on-brand blog posts." },
  { id: "booking", name: "Appointment booking", price: 29, status: "soon", blurb: "Let customers book time with you." },
  { id: "payment-gateway", name: "Payment gateway", price: 29, status: "soon", blurb: "Take payments on your site." },
  { id: "migration", name: "Website migration", price: 29, status: "soon", blurb: "Move your existing site across to Start50." },
  { id: "testing", name: "Advanced website testing", price: 29, status: "soon", blurb: "Thorough quality + performance testing." },
  { id: "chatbot", name: "AI chatbot", price: 39, status: "soon", blurb: "An AI assistant that answers your visitors." },
  { id: "ecommerce", name: "Working e-commerce", price: 79, from: true, status: "soon", blurb: "A real store — cart, checkout and orders." },
];

export function addonById(id: string): WebsiteAddon | undefined {
  return ADDONS.find((a) => a.id === id);
}
