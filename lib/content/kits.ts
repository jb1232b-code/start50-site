import type { LucideIcon } from "lucide-react";
import { Store, CalendarClock, Sparkles, Rocket } from "lucide-react";

export type LaunchKit = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  fromPrice: number;
  includes: string[];
  icon: LucideIcon;
  popular?: boolean;
};

/**
 * Business Launch Kits — outcome-based bundles that compose multiple
 * services into one purchasable result. Prices are indicative starting
 * points; the exact scope and price are confirmed before checkout.
 */
export const launchKits: LaunchKit[] = [
  {
    slug: "online-store",
    name: "Launch My Online Store",
    tagline: "Start selling online",
    description:
      "Everything to open a storefront and take your first order — a shop, product pages and a checkout.",
    fromPrice: 149,
    includes: ["Online store website", "Product & category pages", "Secure checkout setup", "Mobile-first design"],
    icon: Store,
    popular: true,
  },
  {
    slug: "service-business",
    name: "Launch My Service Business",
    tagline: "Get found and booked",
    description:
      "A professional site that brings in enquiries — with a booking or contact flow and local SEO basics.",
    fromPrice: 99,
    includes: ["Business website", "Enquiry / booking flow", "Local SEO basics", "Google-ready pages"],
    icon: CalendarClock,
  },
  {
    slug: "personal-brand",
    name: "Launch My Personal Brand",
    tagline: "Stand out online",
    description:
      "A sharp landing page plus the content and design to make your name memorable.",
    fromPrice: 79,
    includes: ["Landing page", "Brand style & logo touch-ups", "Launch content", "Social-ready assets"],
    icon: Sparkles,
  },
  {
    slug: "startup-mvp",
    name: "Launch My Startup MVP",
    tagline: "Test your idea fast",
    description:
      "A simple web app and landing page to put your idea in front of real users and gather signal.",
    fromPrice: 299,
    includes: ["Web app MVP", "Marketing landing page", "Custom domain setup", "Analytics-ready"],
    icon: Rocket,
  },
];
