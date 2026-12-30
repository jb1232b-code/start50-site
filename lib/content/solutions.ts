import type { LucideIcon } from "lucide-react";
import { Rocket, Store, Building2, Users } from "lucide-react";

export type Solution = {
  slug: string;
  icon: LucideIcon;
  eyebrow: string;
  name: string;
  headline: string;
  lead: string;
  painPoints: string[];
  outcomes: { title: string; body: string }[];
  recommended: { title: string; href: string }[];
};

export const solutions: Solution[] = [
  {
    slug: "entrepreneurs",
    icon: Rocket,
    eyebrow: "For entrepreneurs",
    name: "Entrepreneurs",
    headline: "From idea to live before you lose momentum.",
    lead: "You have the idea. You don't have weeks to wait or thousands to spend. Start50 turns your concept into a real, revenue-ready website for $50 — so you can start testing, selling and learning today.",
    painPoints: [
      "Agencies quote thousands and take weeks",
      "DIY builders mean hours of fiddling with no result",
      "You need to look credible from day one",
    ],
    outcomes: [
      { title: "Live in ~30 minutes", body: "Describe your idea and see your finished site in a minute or two. No account needed to start." },
      { title: "$50 to begin", body: "A one-time price with your first year of hosting included. You see the site before you pay." },
      { title: "Room to grow", body: "Your own domain, a store, SEO and more are coming soon to the same dashboard." },
    ],
    recommended: [
      { title: "Build my website", href: "/build" },
      { title: "Browse templates", href: "/templates" },
    ],
  },
  {
    slug: "sme",
    icon: Store,
    eyebrow: "For small businesses",
    name: "Small businesses",
    headline: "A professional website for your business, without the agency bill.",
    lead: "An outdated or missing website costs you customers. Start50 builds a clean, credible site for $50 that you can change yourself by chat. Marketing, store and IT services are coming soon to the same place.",
    painPoints: [
      "An outdated or missing website costs you customers",
      "Juggling separate vendors for site, marketing and IT is costly and slow",
      "Agency and software quotes don't fit a small-business budget",
    ],
    outcomes: [
      { title: "Get found and contacted", body: "A clean, credible site with a contact form. Messages from customers arrive in your dashboard." },
      { title: "Change it yourself", body: "Update words, photos, colours and pages by typing what you want. No developer needed." },
      { title: "Clear, honest pricing", body: "$50 once, first year of hosting included, then US$39 a year. Nothing is charged automatically." },
    ],
    recommended: [
      { title: "Build my website", href: "/build" },
      { title: "See pricing", href: "/pricing" },
    ],
  },
  {
    slug: "enterprise",
    icon: Building2,
    eyebrow: "For enterprises & teams",
    name: "Enterprises",
    headline: "Simple sites and campaign pages in minutes, at a fixed price.",
    lead: "Landing pages and small sites pile up in internal queues and tie up expensive teams. Start50 builds them in minutes for a fixed $50 each. Start50 is self-service; dedicated support is a separate offering for larger businesses, so talk to us if you need it.",
    painPoints: [
      "Campaign pages and microsites stuck in long internal queues",
      "Expensive teams tied up on repeatable, low-complexity builds",
      "Inconsistent quality and unpredictable cost across quick jobs",
    ],
    outcomes: [
      { title: "Speed to market", body: "A small site or campaign page is ready to review in a minute or two." },
      { title: "Predictable cost", body: "$50 per website, hosting US$39 a year from year two. Easy to approve and budget." },
      { title: "Consistent delivery", body: "The same repeatable process every time, so every site meets a known standard." },
    ],
    recommended: [
      { title: "Build a website", href: "/build" },
      { title: "Talk to us", href: "/contact" },
    ],
  },
  {
    slug: "agencies",
    icon: Users,
    eyebrow: "For agencies & resellers",
    name: "Agencies & resellers",
    headline: "Deliver more for clients, at wholesale speed.",
    lead: "Fill delivery gaps and take on more work without growing headcount. Start50 gives agencies a fast, affordable way to deliver small websites for clients. A formal reseller programme is coming soon.",
    painPoints: [
      "Small jobs aren't worth your team's time",
      "Overflow work forces you to turn clients away",
      "Margins get squeezed on low-budget builds",
    ],
    outcomes: [
      { title: "Expand what you offer", body: "Deliver small websites today without hiring for it. Stores, SEO and more are coming soon." },
      { title: "Protect your margin", body: "A fixed $50 per website on fast, repeatable work." },
      { title: "Scale on demand", body: "Take on overflow and small jobs profitably, whenever they land." },
    ],
    recommended: [
      { title: "Partner programme", href: "/partners" },
      { title: "Talk to us", href: "/contact" },
    ],
  },
];

export function getSolution(slug: string) {
  return solutions.find((s) => s.slug === slug);
}
