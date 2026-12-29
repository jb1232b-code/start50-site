export type Package = {
  slug: string;
  name: string;
  price: number;
  cadence: string;
  tagline: string;
  features: string[];
  highlight?: boolean;
  cta: string;
};

/**
 * Website packages shown on the pricing page. The $50 Starter is the
 * flagship anchor; higher tiers add scope. Prices are one-time unless
 * noted. Add-ons (custom domain, email, extra pages) are shown with
 * their own prices and any renewal costs at checkout.
 */
export const packages: Package[] = [
  {
    slug: "starter",
    name: "Launch Starter",
    price: 50,
    cadence: "one-time",
    tagline: "The $50 flagship — everything you need to be online.",
    features: [
      "Professional multi-page website",
      "Mobile-first, fast & SEO-ready",
      "Start50 web address",
      "First year of hosting included, then US$39 a year",
      "Delivered in ~30 minutes",
      "Edit anytime from your workspace",
    ],
    cta: "Start for $50",
  },
  {
    slug: "business",
    name: "Launch Business",
    price: 149,
    cadence: "one-time",
    tagline: "More pages and polish for an established presence.",
    features: [
      "Everything in Starter",
      "Up to ~6 pages",
      "Professional copywriting",
      "Contact / enquiry form",
      "Basic SEO setup",
      "Custom domain connection",
    ],
    highlight: true,
    cta: "Choose Business",
  },
  {
    slug: "growth",
    name: "Launch Growth",
    price: 349,
    cadence: "one-time",
    tagline: "A richer site built to convert and scale.",
    features: [
      "Everything in Business",
      "Up to ~10 pages",
      "Premium design pass",
      "Advanced on-page SEO",
      "Blog / resources section",
      "30 days of post-launch support",
    ],
    cta: "Choose Growth",
  },
];

export const addOns = [
  { name: "Custom domain", note: "Shown with first-year + renewal price before you buy" },
  { name: "Business email", note: "Professional inbox on your domain" },
  { name: "Extra pages", note: "Add pages as your site grows" },
  { name: "Copywriting", note: "Done-for-you words that sell" },
  { name: "Logo & branding", note: "A clean, memorable identity" },
  { name: "SEO & growth", note: "Get found on Google over time" },
];
