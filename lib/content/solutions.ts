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
      { title: "Live in ~30 minutes", body: "Describe your idea and get a functional site fast — no account needed to start." },
      { title: "$50 to begin", body: "A one-time price with a clear scope. Upgrade only when you're ready." },
      { title: "Room to grow", body: "Add a store, SEO, content or an app from the same marketplace as you scale." },
    ],
    recommended: [
      { title: "Start50 Launch", href: "/marketplace/launch" },
      { title: "Launch My Startup MVP", href: "/pricing" },
    ],
  },
  {
    slug: "sme",
    icon: Store,
    eyebrow: "For small businesses",
    name: "Small businesses",
    headline: "Your website, marketing and IT — one modern platform, one budget.",
    lead: "Most small businesses pay a different vendor for the website, another for marketing, another for IT — and overpay for all three. Start50 consolidates it onto one AI-powered platform at wholesale prices, so you spend less and manage less.",
    painPoints: [
      "An outdated or missing website costs you customers",
      "Juggling separate vendors for site, marketing and IT is costly and slow",
      "Agency and software quotes don't fit a small-business budget",
    ],
    outcomes: [
      { title: "Get found and booked", body: "A clean, credible site with an enquiry or booking flow and local SEO basics." },
      { title: "One place for everything", body: "Website, content, SEO, store, automation and IT support — managed together, not across ten tools." },
      { title: "Clear, honest pricing", body: "One-time prices with scope and any renewals shown before you pay. No lock-in." },
    ],
    recommended: [
      { title: "Launch My Service Business", href: "/pricing" },
      { title: "Explore business setup", href: "/business-setup" },
    ],
  },
  {
    slug: "enterprise",
    icon: Building2,
    eyebrow: "For enterprises & teams",
    name: "Enterprises",
    headline: "Offload routine digital production — at AI speed, under control.",
    lead: "Landing pages, microsites, content and everyday web work pile up in internal queues and tie up expensive teams. Start50 is a fast, cost-controlled production layer: hand off the routine digital work, keep your people on what only they can do.",
    painPoints: [
      "Campaign pages and microsites stuck in long internal queues",
      "Expensive teams tied up on repeatable, low-complexity builds",
      "Inconsistent quality and unpredictable cost across quick jobs",
    ],
    outcomes: [
      { title: "Speed to market", body: "Spin up landing pages, microsites and digital assets in a fraction of the usual time." },
      { title: "Predictable cost", body: "Transparent, fixed pricing per deliverable — easy to approve and budget against." },
      { title: "Consistent delivery", body: "A repeatable, AI-driven process so every deliverable meets a known standard." },
    ],
    recommended: [
      { title: "Start50 Launch", href: "/marketplace/launch" },
      { title: "Talk to us", href: "/contact" },
    ],
  },
  {
    slug: "agencies",
    icon: Users,
    eyebrow: "For agencies & resellers",
    name: "Agencies & resellers",
    headline: "Deliver more for clients, at wholesale speed.",
    lead: "Fill delivery gaps and take on more work without growing headcount. Start50 gives agencies a fast, affordable production engine for websites and digital services you can offer your clients.",
    painPoints: [
      "Small jobs aren't worth your team's time",
      "Overflow work forces you to turn clients away",
      "Margins get squeezed on low-budget builds",
    ],
    outcomes: [
      { title: "Expand what you offer", body: "Add websites, stores, SEO and more without hiring for every skill." },
      { title: "Protect your margin", body: "Wholesale-style pricing on fast, repeatable deliverables." },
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
