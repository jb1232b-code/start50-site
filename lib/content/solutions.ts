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
  /** One short, bold line that sums the page up. */
  statement: string;
  /** How this kind of customer uses Start50, in three steps. Must match the real process. */
  steps: { title: string; body: string }[];
  /** Kinds of business whose real templates are shown as examples (ids from the template catalogue). */
  industries: string[];
  /** Where to go next on the site. */
  explore: { title: string; body: string; href: string }[];
  /** The closing line of the page. */
  closing: string;
  /** The four big numbers under the hero. They differ by audience: the $50 start leads only for
      people starting out and small businesses. Every one must be true of the product today. */
  facts: { big: string; small: string }[];
  /** The two buttons in the hero. */
  cta: { primary: { label: string; href: string }; secondary: { label: string; href: string } };
  /** For audiences that need more than one $50 site: what else there is, right under the numbers. */
  beyond?: { title: string; lead: string; items: { title: string; body: string; href: string; tag?: string }[] };
};

const STARTER_FACTS = [
  { big: "$50", small: "once, for the website" },
  { big: "5 min", small: "to see your finished site" },
  { big: "1,200+", small: "templates to start from" },
  { big: "10", small: "free edits by chat, every day" },
];
const STARTER_CTA = { primary: { label: "Start for $50", href: "/build" }, secondary: { label: "Browse templates", href: "/templates" } };
const SALES_CTA = { primary: { label: "Talk to sales", href: "/contact#sales" }, secondary: { label: "Try the builder", href: "/build" } };

const EXPLORE = {
  templates: { title: "Templates", body: "1,200+ designs for 100+ kinds of business.", href: "/templates" },
  pricing: { title: "Pricing", body: "$50 once. Hosting US$39 a year from year two.", href: "/pricing" },
  how: { title: "How it works", body: "From one sentence to a live site, step by step.", href: "/how-it-works" },
  blogs: { title: "Blog posts", body: "From US$10 a blog, or 50 at once.", href: "/marketplace/content/blog-content" },
  seo: { title: "SEO, GEO & AEO", body: "Get found on Google, Bing and in AI answers. From US$29.99.", href: "/marketplace/growth/seo-geo-aeo" },
  setup: { title: "Business setup plan", body: "A simple checklist for starting your business.", href: "/business-setup/plan" },
  faq: { title: "Questions, answered", body: "What you get, what it costs, how support works.", href: "/faq" },
  partners: { title: "Partner programme", body: "Coming soon. Register your interest.", href: "/partners" },
  contact: { title: "Dedicated support", body: "A separate offering for larger businesses. Ask us.", href: "/contact" },
  soon: { title: "What is coming", body: "Business email, stores and more.", href: "/marketplace" },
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
      { title: "Live in ~30 minutes", body: "Describe your idea and see your finished site within five minutes. No account needed to start." },
      { title: "$50 to begin", body: "A one-time price with your first year of hosting included. You see the site before you pay." },
      { title: "Room to grow", body: "Add your own domain from your dashboard today. A store, business email and more are coming soon to the same place." },
    ],
    recommended: [
      { title: "Build my website", href: "/build" },
      { title: "Browse templates", href: "/templates" },
    ],
    statement: "Stop planning the website. Have one tonight.",
    steps: [
      { title: "Say what your business is", body: "One sentence. Or pick a template that is close and change it." },
      { title: "See your website", body: "Designed, written and illustrated within five minutes. Change anything by chat. Nothing is charged yet." },
      { title: "Go live for $50", body: "Pay once, create your account, and your site is online. Share the link the same evening." },
    ],
    industries: ["personal-brand", "home-bakery", "online-tutoring", "photographer", "handmade-crafts", "personal-trainer"],
    explore: [EXPLORE.templates, EXPLORE.how, EXPLORE.pricing, EXPLORE.setup, EXPLORE.seo, EXPLORE.faq],
    closing: "Your idea deserves a real address.",
    facts: STARTER_FACTS,
    cta: STARTER_CTA,
  },
  {
    slug: "sme",
    icon: Store,
    eyebrow: "For small businesses",
    name: "Small businesses",
    headline: "A professional website for your business, without the agency bill.",
    lead: "An outdated or missing website costs you customers. Start50 builds a clean, credible site for $50 that you can change yourself by chat. Add SEO and blog posts when you want more customers to find you.",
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
    statement: "Look as good online as you are in person.",
    steps: [
      { title: "Describe your business", body: "What you do, where you are, what you sell. Or start from a template made for your trade." },
      { title: "Check it and change it", body: "Your services, opening hours, photos and contact form, ready to review. Change anything by typing." },
      { title: "Go live and get enquiries", body: "Pay $50 once. Customer messages arrive in your dashboard. Add SEO or blog posts when you want more traffic." },
    ],
    industries: ["restaurant", "salon", "cleaning-service", "dental-clinic", "tuition-centre", "plumber"],
    explore: [EXPLORE.templates, EXPLORE.pricing, EXPLORE.seo, EXPLORE.blogs, EXPLORE.how, EXPLORE.faq],
    closing: "The website your business should already have.",
    facts: STARTER_FACTS,
    cta: { primary: { label: "Start for $50", href: "/build" }, secondary: { label: "See pricing", href: "/pricing" } },
  },
  {
    slug: "enterprise",
    icon: Building2,
    eyebrow: "For enterprises & teams",
    name: "Enterprises",
    headline: "Simple sites and campaign pages in minutes, at a fixed price.",
    lead: "Landing pages and small sites pile up in internal queues and tie up expensive teams. Start50 builds them in minutes at a fixed price per site. Enterprise SEO, content at volume and dedicated support are arranged separately with sales.",
    painPoints: [
      "Campaign pages and microsites stuck in long internal queues",
      "Expensive teams tied up on repeatable, low-complexity builds",
      "Inconsistent quality and unpredictable cost across quick jobs",
    ],
    outcomes: [
      { title: "Speed to market", body: "A small site or campaign page is ready to review within five minutes." },
      { title: "Predictable cost", body: "$50 per website, hosting US$39 a year from year two. Easy to approve and budget." },
      { title: "Consistent delivery", body: "The same repeatable process every time, so every site meets a known standard." },
    ],
    recommended: [
      { title: "Build a website", href: "/build" },
      { title: "Talk to us", href: "/contact" },
    ],
    statement: "Small sites should not need a project plan.",
    steps: [
      { title: "Brief it in a sentence", body: "A campaign, an event, a product line, a location. Describe it or start from a template." },
      { title: "Review it the same hour", body: "A complete site to look at within five minutes. Adjust the words and look by chat before anyone pays." },
      { title: "Publish at a fixed cost", body: "$50 per site, hosting US$39 a year from year two. No retainers and nothing charged automatically." },
    ],
    industries: ["consulting", "saas-startup", "it-services", "event-planner", "recruitment", "real-estate"],
    explore: [EXPLORE.contact, EXPLORE.pricing, EXPLORE.seo, EXPLORE.templates, EXPLORE.how, EXPLORE.faq],
    closing: "Ship the small site today.",
    facts: [
      { big: "5 min", small: "from a one-line brief to a site you can review" },
      { big: "1,200+", small: "designs across 100+ kinds of business" },
      { big: "Fixed", small: "price per site, known before you start" },
      { big: "0", small: "retainers. Nothing is charged automatically" },
    ],
    cta: SALES_CTA,
    beyond: {
      title: "More than a single website.",
      lead: "The $50 website is where small teams start. Larger organisations usually need more around it, and that is arranged with sales.",
      items: [
        { title: "Enterprise SEO, GEO and AEO", body: "Search, AI-answer and local visibility at the enterprise level, scoped and priced for you.", href: "/marketplace/growth/seo-geo-aeo", tag: "On request" },
        { title: "Larger websites", body: "Launch Business and Launch Growth: more pages, copywriting, a premium design pass and deeper SEO, built to order by our team.", href: "/pricing", tag: "By enquiry" },
        { title: "Dedicated support", body: "Start50 is self-service. A dedicated support arrangement is a separate offering for larger businesses.", href: "/contact#sales", tag: "On request" },
        { title: "Many sites, one team", body: "Campaigns, locations and product lines, each on its own site at a fixed price. Tell sales what you are planning.", href: "/contact#sales", tag: "Talk to sales" },
      ],
    },
  },
  {
    slug: "agencies",
    icon: Users,
    eyebrow: "For agencies & resellers",
    name: "Agencies & resellers",
    headline: "Deliver more for clients, at wholesale speed.",
    lead: "Fill delivery gaps and take on more work without growing headcount. Start50 gives agencies a fast way to deliver client websites, blog content and SEO at a fixed cost. A formal reseller programme is coming soon.",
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
    statement: "Say yes to the small jobs again.",
    steps: [
      { title: "Take the brief", body: "Put your client's business into one or two sentences, or choose a template for their trade." },
      { title: "Build it in the meeting", body: "A finished site within five minutes. Refine it by chat while the client watches." },
      { title: "Hand it over", body: "$50 per site. Your client can keep editing it themselves by chat, so small changes stop coming back to you." },
    ],
    industries: ["marketing-agency", "web-design", "graphic-design", "restaurant", "law-firm", "gym"],
    explore: [EXPLORE.partners, EXPLORE.templates, EXPLORE.pricing, EXPLORE.blogs, EXPLORE.seo, EXPLORE.how],
    closing: "More clients served. Same team.",
    facts: [
      { big: "1,200+", small: "designs ready to show a client" },
      { big: "100+", small: "kinds of client business covered" },
      { big: "5 min", small: "from brief to a site your client can see" },
      { big: "50", small: "blog posts in a single order" },
    ],
    cta: SALES_CTA,
    beyond: {
      title: "A delivery line, not just a $50 site.",
      lead: "One website is where your client starts. An agency needs the rest of the service around it.",
      items: [
        { title: "Client websites, fast", body: "A fixed cost per site, so you set your own price and keep the margin. Larger Launch Business and Launch Growth sites are built to order.", href: "/pricing", tag: "Available" },
        { title: "Content at volume", body: "Blog posts 50 at a time, with a preview-and-approve step before anything is published.", href: "/marketplace/content/blog-content", tag: "Available" },
        { title: "SEO, GEO and AEO", body: "Basic, Business and Enterprise levels to add to a client retainer.", href: "/marketplace/growth/seo-geo-aeo", tag: "Available" },
        { title: "Reseller programme", body: "Formal partner terms are coming soon. Running many client sites now? Tell sales what you need.", href: "/contact#sales", tag: "Coming soon" },
      ],
    },
  },
];

export function getSolution(slug: string) {
  return solutions.find((s) => s.slug === slug);
}
