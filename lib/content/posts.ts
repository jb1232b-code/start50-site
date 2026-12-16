export type Post = {
  slug: string;
  title: string;
  description: string;
  category: string;
  readMinutes: number;
  date: string; // ISO
  /** Body as an array of simple blocks for the lightweight article renderer. */
  body: { type: "p" | "h2" | "ul"; text?: string; items?: string[] }[];
};

/**
 * Starter resources/blog content. Honest, practical guides — no fabricated
 * statistics, case studies or customer quotes. Expand via a CMS later.
 */
export const posts: Post[] = [
  {
    slug: "how-to-launch-a-business-website-fast",
    title: "How to launch a business website fast (without overthinking it)",
    description:
      "The handful of things a new website actually needs on day one — and what you can safely add later.",
    category: "Getting started",
    readMinutes: 4,
    date: "2026-12-10",
    body: [
      { type: "p", text: "The biggest mistake new founders make online isn't a bad website — it's no website, because they're waiting for the perfect one. Here's what your first site actually needs, and what can wait." },
      { type: "h2", text: "What day-one really needs" },
      { type: "ul", items: [
        "A clear headline that says what you do and for whom",
        "One obvious next step (buy, book, or contact)",
        "Proof you're real: contact details and a few specifics",
        "Mobile-first layout — most visitors arrive on a phone",
      ] },
      { type: "h2", text: "What can wait" },
      { type: "p", text: "A blog, a custom domain, fancy animations and a ten-page site are all things you can add once you're live and learning from real visitors. Launch simple, then improve with evidence." },
      { type: "p", text: "That's the whole idea behind the $50 Start50 Launch package: get a credible site live in about 30 minutes, then grow it when the business tells you to." },
    ],
  },
  {
    slug: "custom-domain-vs-free-subdomain",
    title: "Custom domain vs free subdomain: which should you start with?",
    description:
      "When a free subdomain is perfectly fine, and when it's worth paying for your own domain.",
    category: "Domains",
    readMinutes: 3,
    date: "2026-12-08",
    body: [
      { type: "p", text: "You can launch on a free Start50 subdomain and connect a custom domain whenever you want. So which should you begin with?" },
      { type: "h2", text: "A free subdomain is fine when…" },
      { type: "ul", items: [
        "You're validating an idea and want to be live today",
        "You're sharing with a small group for feedback",
        "Budget is tight and you'd rather spend it on the build",
      ] },
      { type: "h2", text: "A custom domain is worth it when…" },
      { type: "ul", items: [
        "You're taking real customers or payments",
        "You're printing it on cards, ads or packaging",
        "You want a branded email address to match",
      ] },
      { type: "p", text: "Whatever you choose, Start50 always shows the first-year and renewal price before you buy — no surprise charges." },
    ],
  },
  {
    slug: "what-makes-a-website-convert",
    title: "What actually makes a website convert",
    description:
      "Clarity beats cleverness. A short, practical checklist for turning visitors into customers.",
    category: "Growth",
    readMinutes: 5,
    date: "2026-12-04",
    body: [
      { type: "p", text: "A website converts when a visitor instantly understands what you offer, trusts you enough to act, and finds it effortless to take the next step. Everything else is decoration." },
      { type: "h2", text: "The three-second test" },
      { type: "p", text: "Show your homepage to someone for three seconds, then hide it. Can they tell you what you sell, who it's for, and what to do next? If not, start there." },
      { type: "h2", text: "A practical checklist" },
      { type: "ul", items: [
        "One clear headline, not a clever slogan",
        "A single primary action per page",
        "Prices or a clear path to them — don't hide the ask",
        "Fast loading, especially on mobile",
        "Honest proof: no invented reviews or fake badges",
      ] },
      { type: "p", text: "Start simple, publish, and improve one thing at a time based on what real visitors do." },
    ],
  },
];

export function getPost(slug: string) {
  return posts.find((p) => p.slug === slug);
}
