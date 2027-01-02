import { Building2, Compass, Globe, Megaphone, Puzzle, ShieldCheck, Smartphone, type LucideIcon } from "lucide-react";

/* The end-to-end journey on the Business Setup page: start with the $50 website, then build
   up. One list feeds both the tower in the hero and the stacking cards under it, so the two
   can never disagree.

   `status` follows the availability rule: "live" is buyable today, "request" is available by
   asking, "mixed" has both live and coming parts, "soon" is not built yet. */

export type StageStatus = "live" | "request" | "mixed" | "soon";

export type Stage = {
  key: string;
  icon: LucideIcon;
  /** Short name for the tower. */
  short: string;
  /** Title of the step card. */
  title: string;
  status: StageStatus;
  statusLabel: string;
  line: string;
  points: string[];
  href: string;
  cta: string;
};

export const STAGES: Stage[] = [
  {
    key: "website", icon: Globe, short: "Your website", title: "Start with a website.", status: "live", statusLabel: "Available now",
    line: "One sentence in, a finished website out. Live for $50, paid once.",
    points: ["Up to 5 pages, written and illustrated for you", "Secure, phone-ready and live worldwide", "First year of hosting included"],
    href: "/build", cta: "Start for $50",
  },
  {
    key: "company", icon: Building2, short: "Your company", title: "Register your company.", status: "soon", statusLabel: "Coming soon",
    line: "Company registration done online, with identity checks (KYC) built in. No office visits and no paperwork to chase.",
    points: ["Singapore and the United States first", "Identity check (KYC) online", "More countries to follow"],
    href: "/business-setup/plan", cta: "Build your setup plan",
  },
  {
    key: "features", icon: Puzzle, short: "More for your site", title: "Add what your site needs.", status: "mixed", statusLabel: "Some available now",
    line: "Start small, then add as you grow. Each extra has its own price, so you only pay for what you use.",
    points: ["Now: extra pages, more edits, premium photos", "Now: your own domain, registered and connected for you", "Coming soon: business email, online store and bookings"],
    href: "/pricing", cta: "See prices",
  },
  {
    key: "marketing", icon: Megaphone, short: "Marketing", title: "Get found by customers.", status: "request", statusLabel: "Available by request",
    line: "Blog posts and search work, so people find you on search engines and in AI answers.",
    points: ["SEO, GEO and AEO from US$29.99", "Blog posts from US$10 each", "Enterprise SEO on request"],
    href: "/marketplace/growth/seo-geo-aeo", cta: "See SEO and blogs",
  },
  {
    key: "apps", icon: Smartphone, short: "Your app", title: "Build your app.", status: "soon", statusLabel: "Coming soon",
    line: "For when a website is no longer enough: an app for your customers, or a screen for your team to manage them.",
    points: ["iPhone and Android apps", "A customer database with a clean interface", "Designed (UI and UX) around how you work"],
    href: "/marketplace/apps", cta: "See what is planned",
  },
  {
    key: "security", icon: ShieldCheck, short: "Security and certification", title: "Prove it is secure.", status: "soon", statusLabel: "Coming soon",
    line: "For when bigger customers start asking questions: independent testing, and the certificates they want to see.",
    points: ["Penetration testing", "Specialist providers in one marketplace", "Help towards professional certifications"],
    href: "/marketplace/test", cta: "See what is planned",
  },
  {
    key: "guided", icon: Compass, short: "Guided setup", title: "Get guided, end to end.", status: "soon", statusLabel: "Coming soon",
    line: "One consultation that maps your whole setup, from the first website to a running company, in the right order for you.",
    points: ["A plan built around your business", "Every step in the right order", "A larger setup today? Talk to sales"],
    href: "/contact#sales", cta: "Talk to sales",
  },
];
