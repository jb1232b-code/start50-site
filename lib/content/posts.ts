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
    title: "Your own domain vs a free web address: which should you start with?",
    description:
      "When a free web address is perfectly fine, and when it's worth paying for your own domain.",
    category: "Domains",
    readMinutes: 3,
    date: "2026-12-08",
    body: [
      { type: "p", text: "Every Start50 website launches at a free Start50 web address, and you can add your own domain from your dashboard whenever you like. So which should you begin with?" },
      { type: "h2", text: "A free web address is fine when…" },
      { type: "ul", items: [
        "You're validating an idea and want to be live today",
        "You're sharing with a small group for feedback",
        "Budget is tight and you'd rather spend it on the build",
      ] },
      { type: "h2", text: "Your own domain is worth it when…" },
      { type: "ul", items: [
        "You're taking real customers or payments",
        "You're printing it on cards, ads or packaging",
        "You want a branded email address to match",
      ] },
      { type: "p", text: "When you are ready, open My Domains in your dashboard, search for a name and pay. It is registered in your name and connected to your website for you. The first-year and renewal price are always shown before you buy. No surprise charges." },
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
  {
    slug: "how-to-start-a-business-online-2026",
    title: "How to start a business online in 2026 — the modern, cheaper way",
    description:
      "The old way meant hiring a vendor for every piece. The modern way lets AI and shared buying power do most of the heavy lifting.",
    category: "Getting started",
    readMinutes: 5,
    date: "2026-12-18",
    body: [
      { type: "p", text: "Not long ago, starting a business online meant assembling a small team of strangers: a designer for the logo, a developer for the website, a copywriter for the words, someone else for hosting and email. Each one cost money, each one took time, and each one needed managing. Most people stalled before they ever launched." },
      { type: "p", text: "That vendor-by-vendor path still exists, and for complex projects it still makes sense. But for most people starting out, there is now a faster and far cheaper route. Here is what the modern path actually looks like." },
      { type: "h2", text: "Start with the front door" },
      { type: "p", text: "Your website is the one thing nearly every business needs on day one. It is where people check that you are real, understand what you offer, and decide whether to act. So that is where to begin — not with a six-month plan." },
      { type: "p", text: "With Start50, the entry point is a $50 one-time starter site that an AI builds with you in about 30 minutes. You describe the business, it drafts the pages, and you refine by chatting. It goes live at a free Start50 web address, and you can add your own domain from your dashboard." },
      { type: "h2", text: "Add the rest as you need it" },
      { type: "p", text: "Once you are live, you can layer on the other pieces when the business actually calls for them — not before:" },
      { type: "ul", items: [
        "Branding: a consistent logo, colours and voice",
        "Business tools: email, scheduling, payments, analytics",
        "Formal setup: registering the company when you are ready to trade seriously (company registration is coming soon via Start50 — early access rather than a live service today)",
        "Growth: content, search visibility and ads once you know what converts",
      ] },
      { type: "h2", text: "Why this is cheaper" },
      { type: "p", text: "Two things bring the cost down. AI does work that used to need several specialists, so you are not paying for each separately. And a marketplace that buys services in volume can pass wholesale-style pricing on to you, with the price shown before you commit. You stay in control of what you buy and when." },
      { type: "p", text: "The point is not to do everything at once. It is to get a credible business online this week, then grow it deliberately — without the old cost and delay standing in your way." },
    ],
  },
  {
    slug: "website-vs-full-business-setup",
    title: "Website vs full business setup: what you need, and when",
    description:
      "You don't need everything on day one. Here's a sensible order for building out a business, starting with the thing that earns you attention.",
    category: "Getting started",
    readMinutes: 4,
    date: "2026-12-15",
    body: [
      { type: "p", text: "One of the most common reasons people never start is that they try to do everything at once — register the company, design a brand, set up accounting, build a shop — before they have a single customer. It is exhausting, expensive, and usually unnecessary." },
      { type: "p", text: "A better approach is to sequence it. Do the thing that creates momentum first, then add structure as the business grows into it." },
      { type: "h2", text: "First: a website" },
      { type: "p", text: "A website is the lowest-risk, highest-return first step. It makes you findable, explains what you do, and gives people a way to act. You can launch one in about 30 minutes for $50 with Start50, test your idea against real visitors, and learn before spending more." },
      { type: "h2", text: "Next: brand and tools" },
      { type: "p", text: "Once people are arriving, consistency starts to matter. This is the moment to tidy up your brand and connect the tools that save you time:" },
      { type: "ul", items: [
        "A simple, consistent logo and colour set",
        "A business email address that matches your domain",
        "A way to take bookings or payments",
        "Basic analytics so you can see what works",
      ] },
      { type: "h2", text: "Later: formal business setup" },
      { type: "p", text: "Registering a company, sorting tax and opening business banking are real steps — but they rarely need to come first. Many people trade and validate before they formalise. Start50 is building company registration and formal setup as a coming-soon, early-access part of the platform, so you will be able to handle it in the same place when the time is right." },
      { type: "h2", text: "A simple rule" },
      { type: "p", text: "Add each piece when the business starts to feel the lack of it, not before. That keeps your costs tied to real progress, and it stops the setup from becoming a project that never ends." },
    ],
  },
  {
    slug: "why-ai-makes-starting-a-business-cheaper",
    title: "Why AI makes starting a business cheaper than ever",
    description:
      "AI genuinely lowers the cost and time of getting started — but it helps to be clear about what it does well and what still needs you.",
    category: "Growth",
    readMinutes: 5,
    date: "2026-12-12",
    body: [
      { type: "p", text: "The cost of starting a business has quietly collapsed over the past few years, and AI is a big part of why. But the story is often oversold, so it is worth being precise about where the savings actually come from — and where they don't." },
      { type: "h2", text: "What AI does well" },
      { type: "p", text: "AI is very good at the first draft. It can turn a plain description of your business into a structured website, suggest the sections you need, write clear starting copy, and handle the fiddly layout work that used to take a developer hours. That compresses something that once took weeks into something you can do in an afternoon." },
      { type: "ul", items: [
        "Drafting pages, copy and structure from a short brief",
        "Making sensible default choices so you are not starting from a blank page",
        "Letting you edit by describing changes in plain language",
        "Handling repetitive setup work that doesn't need human judgement",
      ] },
      { type: "h2", text: "What AI doesn't replace" },
      { type: "p", text: "AI does not know your customers, your prices or your judgement. It cannot decide what makes your offer worth choosing, and it will not do the work of talking to people and improving based on what they say. Treat the output as a strong starting point you shape, not a finished business." },
      { type: "h2", text: "The second source of savings" },
      { type: "p", text: "AI speed is only half of it. The other half is buying power. When a platform aggregates demand across many businesses, it can secure wholesale-style pricing on the services behind the scenes and pass that on. That is why a starter site can be $50 rather than the hundreds it once cost — and why the price is shown up front, before you commit." },
      { type: "p", text: "Put the two together — AI doing the heavy drafting, and aggregation cutting the underlying cost — and the barrier to starting a business is lower than it has ever been. What used to take a budget and a team now takes an idea and an afternoon." },
    ],
  },
  {
    slug: "side-hustle-to-real-business-roadmap",
    title: "From side-hustle to a real business: a simple roadmap",
    description:
      "A practical set of stages for turning something you do on the side into something that stands on its own.",
    category: "Getting started",
    readMinutes: 5,
    date: "2026-12-07",
    body: [
      { type: "p", text: "Plenty of real businesses started as a side-hustle — a few sales to friends, a weekend service, a small shop run after work. The gap between that and a proper business is not as wide as it looks. It is mostly a matter of doing a few things in a sensible order." },
      { type: "h2", text: "Stage 1: Make it findable" },
      { type: "p", text: "If people can only find you through word of mouth, you are capping your growth. A simple website gives you a place to point everyone — a link for your bio, your messages and your cards. This is the cheapest, fastest move you can make, and it is why the $50 starter site exists: get credible and findable first." },
      { type: "h2", text: "Stage 2: Make it repeatable" },
      { type: "p", text: "A hustle relies on you remembering everything. A business writes it down. Decide your prices clearly, set out what people get, and make it easy to buy or book without a back-and-forth every time." },
      { type: "ul", items: [
        "Fixed, visible prices instead of quoting case by case",
        "A clear description of exactly what the customer receives",
        "A simple way to pay or book without messaging you first",
        "A business email address so you look like one company, not a personal account",
      ] },
      { type: "h2", text: "Stage 3: Make it official" },
      { type: "p", text: "Once there is steady money coming in, it is worth putting the structure in place — registering the business, separating your personal and business finances, and keeping proper records. You do not need this on day one, but you will want it before the business gets much bigger. Start50 is building company registration and setup as a coming-soon, early-access feature so this can live alongside the rest." },
      { type: "h2", text: "Stage 4: Make it grow" },
      { type: "p", text: "With the basics solid, growth becomes about doing more of what already works — improving the pages that convert, showing up in search, and reinvesting in the channels that bring real customers. Keep each step tied to evidence, and the hustle quietly becomes a business." },
    ],
  },
  {
    slug: "what-50-dollars-gets-you-ai-website",
    title: "What $50 really gets you with an AI website (and what it doesn't)",
    description:
      "Honest expectations for the starter package: what's included, what to add later, and who it's right for.",
    category: "Getting started",
    readMinutes: 4,
    date: "2026-12-02",
    body: [
      { type: "p", text: "A $50 website sounds too cheap to be real, so it is fair to ask what you actually get — and, just as importantly, what you don't. Here is a straight answer." },
      { type: "h2", text: "What's included" },
      { type: "p", text: "The $50 Start50 starter is a one-time price for a real, live website built with you by AI in about 30 minutes. You describe your business, review what it drafts, and refine it by chatting." },
      { type: "ul", items: [
        "A multi-section website that explains what you offer and how to act",
        "A mobile-friendly layout, since most visitors arrive on a phone",
        "A free Start50 web address to go live on (your own domain can be added from your dashboard)",
        "Edit-by-chat, so you can make changes without touching code",
        "Transparent pricing, with anything beyond the $50 shown before you buy",
      ] },
      { type: "h2", text: "What it isn't" },
      { type: "p", text: "The starter is a strong front door, not a full custom build. It is honest to be clear about the limits:" },
      { type: "ul", items: [
        "It is not a bespoke, hand-designed site made from scratch by an agency",
        "It does not do your positioning, pricing or strategy for you",
        "It is a starting point you are meant to grow, not a one-and-done",
        "Extras like a custom domain or added services are priced separately — always shown up front",
      ] },
      { type: "h2", text: "Who it's right for" },
      { type: "p", text: "If you are starting out, testing an idea, or need a credible presence this week without a big budget, the starter is a genuinely good fit. If you already have a complex site with lots of custom functionality, you will likely outgrow a starter — and that is fine. The whole idea is to get you live affordably, then let you add the branding, tools and formal setup as the business earns them." },
      { type: "p", text: "In short: $50 buys you a real, editable, live website in about half an hour. It does not buy you a finished business — but it removes the most common reason people never start one." },
    ],
  },
];

export function getPost(slug: string) {
  return posts.find((p) => p.slug === slug);
}
