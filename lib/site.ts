import type { LucideIcon } from "lucide-react";
import {
  Globe,
  AppWindow,
  ShoppingCart,
  TrendingUp,
  PenLine,
  Palette,
  ShieldCheck,
  Workflow,
  Server,
  Mail,
  Rocket,
  Building2,
  Users,
  Store,
  BookOpen,
  LifeBuoy,
  HelpCircle,
  Handshake,
  Route,
  Quote,
} from "lucide-react";

export const site = {
  name: "Start50",
  legalName: "Start50",
  tagline: "From Idea to Income, Faster.",
  pitch: "Your Business Website. $50. 30 Minutes.",
  url: "https://start50.co",
  contactEmail: "support@start50.co",
  locale: "en",
  currency: "USD",
} as const;

export type NavLeaf = {
  title: string;
  href: string;
  description?: string;
  icon?: LucideIcon;
  badge?: string;
};

export type NavColumn = { heading: string; items: NavLeaf[] };

export type NavEntry =
  | { label: string; href: string }
  | { label: string; columns: NavColumn[]; featured?: NavLeaf };

/** Product categories — mirror of the catalogue top level. Anything that cannot be bought
 *  today carries the "Soon" badge; remove a badge only when the service is really on sale. */
export const productMenu: NavColumn[] = [
  {
    heading: "Build & launch",
    items: [
      { title: "Start50 Launch", href: "/marketplace/launch", description: "Your website, from $50", icon: Globe, badge: "Available" },
      { title: "Start50 Apps", href: "/marketplace/apps", description: "Web apps & MVPs", icon: AppWindow, badge: "Soon" },
      { title: "Start50 Commerce", href: "/marketplace/commerce", description: "Online stores & payments", icon: ShoppingCart, badge: "Soon" },
    ],
  },
  {
    heading: "Grow & create",
    items: [
      { title: "Start50 Growth", href: "/marketplace/growth", description: "SEO, GEO & AEO", icon: TrendingUp, badge: "Available" },
      { title: "Start50 Content", href: "/marketplace/content", description: "Blog posts from $10", icon: PenLine, badge: "Available" },
      { title: "Start50 Design", href: "/marketplace/design", description: "Branding & creative", icon: Palette, badge: "Soon" },
    ],
  },
  {
    heading: "Operate & automate",
    items: [
      { title: "Start50 Test", href: "/marketplace/test", description: "Testing, a11y & performance", icon: ShieldCheck, badge: "Soon" },
      { title: "Start50 Automate", href: "/marketplace/automate", description: "Workflows & integrations", icon: Workflow, badge: "Soon" },
      { title: "Your own domain", href: "/faq#domains", description: "Registered and connected for you", icon: Server },
      { title: "Business email", href: "/marketplace/domains", description: "An inbox on your own name", icon: Mail, badge: "Soon" },
    ],
  },
];

export const solutionsMenu: NavColumn[] = [
  {
    heading: "By who you are",
    items: [
      { title: "Entrepreneurs", href: "/solutions/entrepreneurs", description: "Go from idea to live fast", icon: Rocket },
      { title: "Small businesses", href: "/solutions/sme", description: "Affordable, done-for-you", icon: Store },
      { title: "Enterprises", href: "/solutions/enterprise", description: "Scale with governance", icon: Building2 },
      { title: "Agencies & resellers", href: "/solutions/agencies", description: "Deliver client sites fast", icon: Users },
    ],
  },
];

export const resourcesMenu: NavColumn[] = [
  {
    heading: "Learn",
    items: [
      { title: "How it works", href: "/how-it-works", description: "From order to live in minutes", icon: Route },
      { title: "Blog", href: "/resources", description: "Guides & playbooks", icon: BookOpen },
      { title: "Customer stories", href: "/resources/customer-stories", description: "In our customers' words", icon: Quote },
      { title: "Help centre", href: "/help", description: "Answers & support", icon: LifeBuoy },
      { title: "FAQs", href: "/faq", description: "Common questions", icon: HelpCircle },
    ],
  },
  {
    heading: "Programmes",
    items: [
      { title: "Partner programme", href: "/partners", description: "Earn with Start50", icon: Handshake },
    ],
  },
];

export const mainNav: NavEntry[] = [
  { label: "Products", columns: productMenu },
  { label: "Business Setup", href: "/business-setup" },
  { label: "Solutions", columns: solutionsMenu },
  { label: "Pricing", href: "/pricing" },
  { label: "Templates", href: "/templates" },
  { label: "Resources", columns: resourcesMenu },
];

export const footerNav: NavColumn[] = [
  {
    heading: "Products",
    items: [
      { title: "Build my website", href: "/build" },
      { title: "Templates", href: "/templates" },
      { title: "Blog posts", href: "/marketplace/content/blog-content" },
      { title: "SEO, GEO & AEO", href: "/marketplace/growth/seo-geo-aeo" },
      { title: "Coming soon", href: "/marketplace" },
    ],
  },
  {
    heading: "Solutions",
    items: [
      { title: "Entrepreneurs", href: "/solutions/entrepreneurs" },
      { title: "Small business", href: "/solutions/sme" },
      { title: "Enterprise", href: "/solutions/enterprise" },
      { title: "Agencies", href: "/solutions/agencies" },
    ],
  },
  {
    heading: "Company",
    items: [
      { title: "About", href: "/about" },
      { title: "How it works", href: "/how-it-works" },
      { title: "Pricing", href: "/pricing" },
      { title: "Contact", href: "/contact" },
    ],
  },
  {
    heading: "Legal",
    items: [
      { title: "Terms", href: "/legal/terms" },
      { title: "Privacy", href: "/legal/privacy" },
      { title: "Refund policy", href: "/legal/refunds" },
      { title: "Acceptable use", href: "/legal/acceptable-use" },
      { title: "Cookie policy", href: "/legal/cookies" },
      { title: "Domain terms", href: "/legal/domain-terms" },
      { title: "FAQs", href: "/faq" },
    ],
  },
];
