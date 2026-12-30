export type Campaign = {
  headline: string;
  highlight: string;
  sub: string;
  bullets: string[];
  ctaLabel: string;
  priceNote: string;
};

/**
 * Ad landing-page presets, keyed by campaign slug used in the URL:
 *   /l/<campaign>?utm_source=...&utm_campaign=...
 * Unknown slugs fall back to `default`. Keep claims honest — no fabricated
 * numbers, guarantees or testimonials.
 */
export const campaigns: Record<string, Campaign> = {
  default: {
    headline: "Your business website.",
    highlight: "$50. 30 minutes.",
    sub: "A professional, mobile-first website — built for you and live in about 30 minutes. No agency, no DIY builder, no waiting.",
    bullets: ["From $50, one-time", "Live in ~30 minutes", "No account needed to start", "Clear scope before you pay"],
    ctaLabel: "Start for $50",
    priceNote: "One-time $50 · optional upgrades shown with prices before you buy",
  },
  "50-website": {
    headline: "Get a real website for",
    highlight: "just $50.",
    sub: "Skip the $2,000 agency quote and the DIY headache. Describe your idea and we'll build your site — live in about 30 minutes.",
    bullets: ["Professional multi-page site", "Mobile-first & SEO-ready", "A Start50 web address to go live", "Edit and grow anytime"],
    ctaLabel: "Build my $50 website",
    priceNote: "One-time $50 · no subscription required to launch",
  },
  "launch-fast": {
    headline: "From idea to live in",
    highlight: "30 minutes.",
    sub: "Stop waiting weeks to get online. Start50 builds your business website for you, fast — so you can start getting customers today.",
    bullets: ["Done for you — no builders to learn", "Live in ~30 minutes", "From $50, one-time", "Add a store, SEO or app later"],
    ctaLabel: "Launch my website",
    priceNote: "Starting at $50 · clear scope and price up front",
  },
  "online-store": {
    headline: "Open your online store,",
    highlight: "affordably.",
    sub: "Everything you need to start selling online — a storefront, product pages and checkout — built for you and ready fast.",
    bullets: ["Online store built for you", "Secure checkout setup", "Mobile-first design", "From $149"],
    ctaLabel: "Start my store",
    priceNote: "Store kits from $149 · scope and price shown before you pay",
  },
};

export function getCampaign(slug: string): Campaign {
  return campaigns[slug] ?? campaigns.default;
}
