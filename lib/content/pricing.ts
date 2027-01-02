export type Package = {
  slug: string;
  name: string;
  price: number;
  cadence: string;
  tagline: string;
  features: string[];
  highlight?: boolean;
  /** Shown, but not on sale yet. */
  soon?: boolean;
  /** Built to order by our team today, by enquiry; the automated version is coming soon. */
  enquiry?: boolean;
  cta: string;
};

/**
 * Website packages shown on the pricing page. The $50 Starter is built instantly.
 * The larger packages are marked `enquiry`: our team builds them to order today,
 * and the automated version is coming soon. The
 * add-ons below mirror the customer dashboard (lib/portal/features.ts): an
 * add-on has a price here only when it can be bought there.
 */
export const packages: Package[] = [
  {
    slug: "starter",
    name: "Launch Starter",
    price: 50,
    cadence: "one-time",
    tagline: "The $50 flagship — everything you need to be online.",
    features: [
      "Professional website, up to 5 pages",
      "Mobile-first, fast & SEO-ready",
      "Start50 web address",
      "First year of hosting included, then US$39 a year",
      "Contact form with messages in your dashboard",
      "Change it by chat, 10 free edits a day",
    ],
    highlight: true,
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
    enquiry: true,
    cta: "Enquire",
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
      "Priority build",
    ],
    enquiry: true,
    cta: "Enquire",
  },
];

export const addOns: { name: string; note: string; price?: string; soon?: boolean }[] = [
  { name: "Hosting from year two", price: "US$39 a year", note: "Your first year is included. Never charged automatically." },
  { name: "50 extra AI edits", price: "US$10", note: "For when the 10 free edits a day are used. They never expire." },
  { name: "Premium photo upgrade", price: "US$19", note: "New, higher-quality photos across your site." },
  { name: "Additional page", price: "US$5", note: "Add a sixth page to your site." },
  { name: "Blog posts", price: "From US$10 a blog", note: "One at a time, or 50 at once. Ordered by request." },
  { name: "SEO, GEO & AEO", price: "From US$29.99", note: "Basic US$29.99, Business US$99.99, Enterprise on request." },
  { name: "Your own domain", price: "Priced per name, yearly", note: "Search, pay and it is registered in your name and connected for you. First-year and renewal price shown before you pay." },
  { name: "Business email", soon: true, note: "A professional inbox on your own domain." },
];

/** Where the Enquire button of a built-to-order package goes: the contact form, prefilled. */
export const enquiryHref = (name: string) => `/contact?order=${encodeURIComponent(`${name} (custom build)`)}`;
