import "server-only";
import type { Category, Product } from "./types";

/* =========================================================================
   AVAILABILITY RULE: a service is "available" only when a customer can buy it
   and receive it today (the US$50 website, and the features sold inside the
   customer dashboard, see lib/portal/features.ts). Everything else is
   "coming_soon": it is shown, labelled Coming soon, and cannot be ordered.
   Change a service to "available" only when it really works end to end.

   The Start50 catalogue — SERVER ONLY (the `server-only` import above makes
   a build fail if this file is ever imported into a client component), so the
   `internal` commercial fields here never reach the browser. Public pages read
   sanitized data through lib/catalog/index.ts.

   Economics in `internal` are planning figures used for profitability
   reporting (Stage 6); they are NOT shown to customers.
   ========================================================================= */

export const categories: Category[] = [
  { slug: "launch", name: "Launch", tagline: "Websites & landing pages", description: "Get online with a professional website or a high-converting landing page — starting at $50.", icon: "globe" },
  { slug: "apps", name: "Apps", tagline: "Web apps & MVPs", description: "Turn an idea into a working web app or internal tool, built and delivered for you.", icon: "appWindow" },
  { slug: "commerce", name: "Commerce", tagline: "Stores & bookings", description: "Start selling or taking bookings online with a storefront and secure checkout.", icon: "shoppingCart" },
  { slug: "growth", name: "Growth", tagline: "SEO, GEO & AEO", description: "Get found on Google and in AI answers with practical, honest optimisation.", icon: "trendingUp" },
  { slug: "content", name: "Content", tagline: "Copy & blogs", description: "Words that sell — website copy, blog posts and marketing content.", icon: "penLine" },
  { slug: "design", name: "Design", tagline: "Branding & creative", description: "A clean, memorable brand — logos, identity and social-ready assets.", icon: "palette" },
  { slug: "test", name: "Test", tagline: "QA, a11y & performance", description: "Make sure it works for everyone — testing, accessibility and speed passes.", icon: "shieldCheck" },
  { slug: "automate", name: "Automate", tagline: "Workflows & integrations", description: "Save hours by connecting your tools and automating the busywork.", icon: "workflow" },
  { slug: "domains", name: "Domains & hosting", tagline: "Everything to go live", description: "Custom domains, business email and reliable hosting — set up for you.", icon: "server" },
];

const REFUND_STD =
  "Clearly-scoped work. Full refund if cancelled before we start; scope-based guarantee after delivery. See our Refund Policy.";

export const products: Product[] = [
  /* ---------------- LAUNCH ---------------- */
  {
    id: "launch-website",
    slug: "website",
    categorySlug: "launch",
    name: "Start50 Launch",
    tagline: "Your business website, built for you",
    description:
      "A professional, mobile-first, SEO-ready website, built for you from one sentence and live at a Start50 address. The $50 flagship.",
    icon: "globe",
    startingPrice: 50,
    startingCadence: "one-time",
    popular: true,
    availability: "available",
    deliveryEstimate: "~30 minutes (Starter)",
    eligibility:
      "Any legitimate business or project. The ~30-minute clock starts once required details are submitted and payment clears.",
    packages: [
      { id: "starter", name: "Launch Starter", price: 50, cadence: "one-time", summary: "Everything you need to be online.", deliveryEstimate: "~30 minutes", highlight: true, features: ["Professional website, up to 5 pages", "Mobile-first, fast & SEO-ready", "Start50 web address", "First year of hosting included", "Change it by chat, any time"] },
      { id: "business", name: "Launch Business", price: 149, cadence: "one-time", summary: "More pages and polish.", deliveryEstimate: "Built to order", enquiry: true, features: ["Up to ~6 pages", "Professional copywriting", "Contact / enquiry form", "Basic SEO setup", "Custom domain connection"] },
      { id: "growth", name: "Launch Growth", price: 349, cadence: "one-time", summary: "A richer site built to convert.", deliveryEstimate: "Built to order", enquiry: true, features: ["Up to ~10 pages", "Premium design pass", "Advanced on-page SEO", "Blog / resources section", "Priority build"] },
    ],
    included: ["Design, build and publish", "Your content and branding applied", "Mobile + SEO-ready markup", "A secure connection (HTTPS), online for customers anywhere", "A Start50 web address and your first year of hosting"],
    excluded: ["Hosting after the first year (US$39 a year)", "Your own domain name (a separate yearly purchase from your dashboard)", "Paid advertising"],
    addOns: [
      { name: "Hosting from year two", price: 39, cadence: "yearly", note: "Never charged automatically. You renew from your dashboard." },
      { name: "50 extra AI edits", price: 10, cadence: "one-time", note: "For when the 10 free edits a day are used" },
      { name: "Premium photo upgrade", price: 19, cadence: "one-time", note: "New, higher-quality photos across your site" },
      { name: "Additional page", price: 5, cadence: "one-time", note: "Add a sixth page" },
      { name: "Your own domain", note: "Bought from your dashboard. First-year and renewal price shown before you pay." },
      { name: "Business email", note: "Coming soon" },
    ],
    faqs: [
      { q: "Is $50 really the full price?", a: "Yes. The website is a one-time $50 and includes your first year of hosting. From the second year, hosting is US$39 a year, and it is never charged automatically." },
      { q: "Can I use my own domain?", a: "Yes. Your website launches at a Start50 address, and you can add your own domain from your dashboard at any time. It is a separate yearly purchase, registered in your name, with the first-year and renewal price shown before you pay." },
    ],
    refund: REFUND_STD,
    internal: { domainCost: 0, hostingCost: 2, aiUsageBudget: 1, fulfilmentCost: 14, supportCost: 3, paymentFeePct: 3, renewalCost: 0, minContributionMargin: 20 },
  },
  {
    id: "launch-landing",
    slug: "landing-page",
    categorySlug: "launch",
    name: "Landing Page",
    tagline: "One page, built to convert",
    description:
      "A single, focused landing page for a campaign, product or launch — fast to ship and easy to point ads at.",
    icon: "rocket",
    startingPrice: 35,
    startingCadence: "one-time",
    availability: "coming_soon",
    deliveryEstimate: "~30 minutes",
    packages: [
      { id: "single", name: "Single Landing", price: 35, cadence: "one-time", summary: "One high-converting page.", deliveryEstimate: "~30 minutes", features: ["One focused landing page", "Mobile-first design", "Clear single call-to-action", "Free subdomain"] },
      { id: "campaign", name: "Campaign Pack", price: 89, cadence: "one-time", summary: "Landing page + thank-you + basic tracking.", deliveryEstimate: "Same day", highlight: true, features: ["Landing + thank-you page", "Lead capture form", "Analytics-ready", "A/B-friendly structure"] },
    ],
    included: ["Single-purpose page", "One clear call-to-action", "Mobile-first build"],
    excluded: ["Multi-page site (see Start50 Launch)", "Ad spend or campaign management"],
    faqs: [{ q: "Good for ads?", a: "Yes — a focused landing page is ideal for paid traffic. Pair it with a clear offer and one call-to-action." }],
    refund: REFUND_STD,
    internal: { hostingCost: 1, fulfilmentCost: 9, paymentFeePct: 3, minContributionMargin: 15 },
  },

  /* ---------------- APPS ---------------- */
  {
    id: "apps-mvp",
    slug: "web-app-mvp",
    categorySlug: "apps",
    name: "Web App MVP",
    tagline: "Test your idea with real users",
    description:
      "A simple, working web app to validate your idea — enough to put in front of users and learn, without a big build.",
    icon: "appWindow",
    startingPrice: 299,
    startingCadence: "one-time",
    availability: "coming_soon",
    deliveryEstimate: "3–7 days",
    eligibility: "Best for a focused, well-defined first version. We'll confirm scope before you pay.",
    packages: [
      { id: "mvp", name: "MVP Build", price: 299, cadence: "one-time", summary: "Your core idea, working.", deliveryEstimate: "3–7 days", features: ["One core workflow", "Responsive web app", "Basic data storage", "Deployed and live"] },
      { id: "mvp-pro", name: "MVP Pro", price: 699, cadence: "one-time", summary: "More features and polish.", deliveryEstimate: "1–2 weeks", highlight: true, features: ["Multiple workflows", "User accounts", "Admin view", "Custom domain"] },
    ],
    included: ["Scoped build of your core feature", "Responsive UI", "Deployment to a live URL"],
    excluded: ["Native mobile apps", "Unlimited revisions", "Ongoing feature development beyond scope"],
    refund: REFUND_STD,
    internal: { hostingCost: 8, aiUsageBudget: 4, fulfilmentCost: 120, supportCost: 15, paymentFeePct: 3, minContributionMargin: 90 },
  },
  {
    id: "apps-internal-tool",
    slug: "internal-tool",
    categorySlug: "apps",
    name: "Internal Tool",
    tagline: "Replace the messy spreadsheet",
    description: "A simple internal tool or dashboard to run part of your business — forms, records and a clear view of what matters.",
    icon: "layoutDashboard",
    startingPrice: 249,
    startingCadence: "one-time",
    availability: "coming_soon",
    deliveryEstimate: "3–7 days",
    packages: [
      { id: "tool", name: "Tool Build", price: 249, cadence: "one-time", summary: "One focused internal tool.", deliveryEstimate: "3–7 days", features: ["Data entry + records", "Simple dashboard", "Private access", "Deployed and live"] },
    ],
    included: ["One internal workflow", "Private, access-controlled view"],
    excluded: ["Enterprise SSO", "Complex integrations (see Automate)"],
    refund: REFUND_STD,
    internal: { hostingCost: 6, fulfilmentCost: 110, paymentFeePct: 3, minContributionMargin: 80 },
  },

  /* ---------------- COMMERCE ---------------- */
  {
    id: "commerce-store",
    slug: "online-store",
    categorySlug: "commerce",
    name: "Online Store",
    tagline: "Start selling online",
    description: "A storefront with product pages and a secure checkout — everything to take your first order.",
    icon: "shoppingCart",
    startingPrice: 149,
    startingCadence: "one-time",
    popular: true,
    availability: "coming_soon",
    deliveryEstimate: "1–2 days",
    packages: [
      { id: "store-starter", name: "Store Starter", price: 149, cadence: "one-time", summary: "Open your shop.", deliveryEstimate: "1–2 days", features: ["Storefront + product pages", "Secure checkout setup", "Up to ~20 products", "Mobile-first"] },
      { id: "store-growth", name: "Store Growth", price: 399, cadence: "one-time", summary: "A shop built to scale.", deliveryEstimate: "2–4 days", highlight: true, features: ["Unlimited product pages", "Collections & search", "Discounts & basic SEO", "Custom domain"] },
    ],
    included: ["Storefront and product pages", "Secure checkout configuration", "Mobile-first design"],
    excluded: ["Payment processor fees (set by the provider)", "Product photography", "Ongoing merchandising"],
    recurring: [{ name: "Hosting & maintenance", price: 9, cadence: "monthly", note: "Optional — keep your store fast and secure" }],
    faqs: [{ q: "Which payment providers?", a: "We set up checkout with established, PCI-compliant providers. Their transaction fees are separate and set by them." }],
    refund: REFUND_STD,
    internal: { hostingCost: 5, fulfilmentCost: 70, supportCost: 8, paymentFeePct: 3, minContributionMargin: 55 },
  },
  {
    id: "commerce-booking",
    slug: "booking-system",
    categorySlug: "commerce",
    name: "Booking System",
    tagline: "Get booked online",
    description: "A website with online booking or appointment scheduling — ideal for services, classes and consultations.",
    icon: "calendarClock",
    startingPrice: 129,
    startingCadence: "one-time",
    availability: "coming_soon",
    deliveryEstimate: "1–2 days",
    packages: [
      { id: "booking", name: "Booking Site", price: 129, cadence: "one-time", summary: "Site + online booking.", deliveryEstimate: "1–2 days", features: ["Business website", "Online booking flow", "Email confirmations", "Mobile-first"] },
    ],
    included: ["Website with a booking/enquiry flow", "Confirmation emails"],
    excluded: ["Payment processor fees", "Staff rostering software"],
    refund: REFUND_STD,
    internal: { hostingCost: 4, fulfilmentCost: 65, paymentFeePct: 3, minContributionMargin: 45 },
  },

  /* ---------------- GROWTH ---------------- */
  {
    id: "growth-seo",
    slug: "seo-geo-aeo",
    categorySlug: "growth",
    name: "SEO, GEO & AEO",
    tagline: "Get found on Google, Bing and in AI answers",
    description:
      "We get your website indexed, listed and readable, so people find you on Google and Bing, on maps, and when they ask an AI assistant. Honest work, no guaranteed-ranking promises.",
    icon: "trendingUp",
    startingPrice: 29.99,
    startingCadence: "one-time",
    popular: true,
    orderBy: "request",
    availability: "available",
    deliveryEstimate: "Agreed when you order",
    packages: [
      { id: "seo-basic", name: "Basic", price: 29.99, cadence: "one-time", summary: "Get indexed and listed.", deliveryEstimate: "Agreed when you order", features: [
        "Your pages submitted to Google and Bing for indexing",
        "Sitemap, Google Search Console and Bing Webmaster Tools set up",
        "A clear title and description for every page",
        "Google Business Profile set up or tidied, linked to your site",
        "Business details marked up so AI assistants can read them",
      ] },
      { id: "seo-business", name: "Business", price: 99.99, cadence: "one-time", summary: "Be the answer in your area.", deliveryEstimate: "Agreed when you order", highlight: true, features: [
        "Everything in Basic",
        "A keyword plan for your services and your area",
        "Question-and-answer content written for AI answers (GEO / AEO)",
        "Bing Places and Apple Maps listings",
        "Page speed and mobile checks, with fixes",
        "A report in plain words: what was done and what to do next",
      ] },
      { id: "seo-enterprise", name: "Enterprise", price: 0, quote: true, cadence: "one-time", summary: "Several locations, languages or sites.", deliveryEstimate: "Agreed when you order", features: [
        "Everything in Business",
        "More than one location, language or website",
        "Competitor tracking",
        "An ongoing content plan, with blog posts",
        "Dedicated support, agreed separately",
      ] },
    ],
    included: ["Indexing and listings set up for you", "On-page titles, descriptions and markup", "A written summary of what was done"],
    excluded: ["Guaranteed rankings or AI citations (no one can promise these)", "Paid advertising", "Link-buying schemes"],
    faqs: [
      { q: "What are GEO and AEO?", a: "Generative and answer engine optimisation: making your business easy for AI assistants and answer boxes to understand and mention. In practice it means clear facts, structured details and direct answers to the questions customers ask." },
      { q: "Can you guarantee page 1?", a: "No, and anyone who does is not being honest. We do the proven work that gives you the best chance over time." },
      { q: "How do I order?", a: "Send a request from this page. Basic is US$29.99 and Business is US$99.99, paid once. Enterprise is priced on request. We send a secure payment link, and nothing is charged until you agree." },
      { q: "Is ongoing support included?", a: "No. Start50 is self-service: you pay for what you need, when you need it. Dedicated support is a separate offering, generally for larger businesses." },
    ],
    refund: REFUND_STD,
    internal: { fulfilmentCost: 45, supportCost: 5, paymentFeePct: 3, minContributionMargin: 40 },
  },

  /* ---------------- CONTENT ---------------- */
  {
    id: "content-copy",
    slug: "website-copywriting",
    categorySlug: "content",
    name: "Website Copywriting",
    tagline: "Words that sell",
    description: "Clear, persuasive copy for your website — so visitors instantly get what you do and why to choose you.",
    icon: "penLine",
    startingPrice: 60,
    startingCadence: "one-time",
    availability: "coming_soon",
    deliveryEstimate: "2–3 days",
    packages: [
      { id: "copy-page", name: "Per Page", price: 60, cadence: "one-time", summary: "One page of sharp copy.", deliveryEstimate: "2–3 days", features: ["One page of copy", "Headline options", "Clear calls-to-action", "One revision"] },
      { id: "copy-site", name: "Full Site", price: 199, cadence: "one-time", summary: "Copy for your whole site.", deliveryEstimate: "3–5 days", highlight: true, features: ["Up to ~6 pages", "Consistent brand voice", "SEO-aware", "Two revisions"] },
    ],
    included: ["Written copy for the agreed pages", "Headline and CTA options"],
    excluded: ["Long-form eBooks", "Blog posts (see Blog Content)"],
    refund: REFUND_STD,
    internal: { fulfilmentCost: 28, paymentFeePct: 3, minContributionMargin: 25 },
  },
  {
    id: "content-blog",
    slug: "blog-content",
    categorySlug: "content",
    name: "Blog Content",
    tagline: "Blog posts for your business, one or fifty",
    description: "Blog posts that bring in search traffic and build trust. Order one at a time, or fifty at once.",
    icon: "bookOpen",
    startingPrice: 10,
    startingCadence: "one-time",
    popular: true,
    orderBy: "request",
    availability: "available",
    deliveryEstimate: "Agreed when you order",
    packages: [
      { id: "blog-manual", name: "Manual blog", price: 10, unit: "per blog", cadence: "one-time", summary: "One post, on a topic you choose.", deliveryEstimate: "Agreed when you order", features: [
        "One blog post on a topic you choose",
        "Written for your business, one at a time",
        "Search-friendly title and description",
      ] },
      { id: "blog-bulk", name: "Automated blogs, bulk upload", price: 50, unit: "50 blogs included", cadence: "one-time", summary: "Fifty posts from one list of topics.", deliveryEstimate: "Agreed when you order", highlight: true, features: [
        "50 blog posts included",
        "Send all your topics or keywords in one list",
        "Written automatically in your business's voice",
        "The fastest way to fill a blog",
      ] },
      { id: "blog-approve", name: "Automated blogs, preview and approve", price: 100, unit: "50 blogs included", cadence: "one-time", summary: "Fifty posts, each one approved by you.", deliveryEstimate: "Agreed when you order", features: [
        "50 blog posts included",
        "You preview every post first",
        "Approve it or ask for changes",
        "Nothing goes out without your yes",
      ] },
    ],
    included: ["Written blog posts", "A search-friendly title and description for each"],
    excluded: ["Guaranteed rankings", "Paid advertising"],
    faqs: [
      { q: "What is the difference between the two automated options?", a: "Both include 50 posts written automatically from your list of topics. With bulk upload they are produced in one go. With preview and approve, you see each post and say yes before it is used." },
      { q: "How do I order?", a: "Send a request from this page. We confirm the details, then send a secure payment link. Nothing is charged until you agree." },
    ],
    refund: REFUND_STD,
    internal: { fulfilmentCost: 4, paymentFeePct: 3, minContributionMargin: 5 },
  },

  /* ---------------- DESIGN ---------------- */
  {
    id: "design-logo",
    slug: "logo-brand",
    categorySlug: "design",
    name: "Logo & Branding",
    tagline: "Look the part",
    description: "A clean, memorable logo and the basics of a brand identity — colours, fonts and simple guidelines.",
    icon: "palette",
    startingPrice: 79,
    startingCadence: "one-time",
    popular: true,
    availability: "coming_soon",
    deliveryEstimate: "2–4 days",
    packages: [
      { id: "logo", name: "Logo", price: 79, cadence: "one-time", summary: "A clean, versatile mark.", deliveryEstimate: "2–4 days", features: ["Logo in colour + mono", "Web + print files", "Two concepts", "One revision"] },
      { id: "brand", name: "Brand Kit", price: 199, cadence: "one-time", summary: "Logo + identity basics.", deliveryEstimate: "3–5 days", highlight: true, features: ["Logo suite", "Colour palette & fonts", "Simple brand guide", "Social profile assets"] },
    ],
    included: ["Logo files for web and print", "Agreed revisions"],
    excluded: ["Trademark registration", "Full rebrand of printed materials"],
    refund: REFUND_STD,
    internal: { fulfilmentCost: 35, aiUsageBudget: 3, paymentFeePct: 3, minContributionMargin: 30 },
  },
  {
    id: "design-social",
    slug: "social-kit",
    categorySlug: "design",
    name: "Social Media Kit",
    tagline: "Consistent, scroll-stopping",
    description: "A set of on-brand social templates and profile assets so your channels look sharp and consistent.",
    icon: "image",
    startingPrice: 59,
    startingCadence: "one-time",
    availability: "coming_soon",
    deliveryEstimate: "2–3 days",
    packages: [
      { id: "social", name: "Social Kit", price: 59, cadence: "one-time", summary: "Templates + profile assets.", deliveryEstimate: "2–3 days", features: ["Profile + banner images", "A set of post templates", "On-brand colours & fonts"] },
    ],
    included: ["Profile and post templates", "On-brand assets"],
    excluded: ["Ongoing content creation", "Paid social management"],
    refund: REFUND_STD,
    internal: { fulfilmentCost: 24, aiUsageBudget: 2, paymentFeePct: 3, minContributionMargin: 20 },
  },

  /* ---------------- TEST ---------------- */
  {
    id: "test-qa",
    slug: "qa-testing",
    categorySlug: "test",
    name: "QA Testing",
    tagline: "Make sure it works",
    description: "A thorough manual test pass across devices and browsers, with a clear report of what to fix.",
    icon: "shieldCheck",
    startingPrice: 99,
    startingCadence: "one-time",
    availability: "coming_soon",
    deliveryEstimate: "2–3 days",
    packages: [
      { id: "qa", name: "QA Pass", price: 99, cadence: "one-time", summary: "Find the bugs before users do.", deliveryEstimate: "2–3 days", features: ["Cross-device testing", "Cross-browser checks", "Prioritised bug report", "Re-test after fixes"] },
    ],
    included: ["Manual testing across devices/browsers", "Written, prioritised report"],
    excluded: ["Fixing third-party software bugs", "Load testing (see Performance)"],
    refund: REFUND_STD,
    internal: { fulfilmentCost: 45, paymentFeePct: 3, minContributionMargin: 40 },
  },
  {
    id: "test-performance",
    slug: "performance-a11y",
    categorySlug: "test",
    name: "Performance & Accessibility",
    tagline: "Fast, and for everyone",
    description: "A performance and accessibility audit with concrete, prioritised recommendations — and the quick wins applied.",
    icon: "gauge",
    startingPrice: 89,
    startingCadence: "one-time",
    availability: "coming_soon",
    deliveryEstimate: "2–3 days",
    packages: [
      { id: "perf", name: "Audit + Quick Wins", price: 89, cadence: "one-time", summary: "Speed and a11y, improved.", deliveryEstimate: "2–3 days", features: ["Performance audit", "Accessibility (WCAG) checks", "Prioritised fixes list", "Quick wins applied"] },
    ],
    included: ["Performance + accessibility audit", "Quick-win fixes applied"],
    excluded: ["Full WCAG certification", "Backend/infrastructure rework"],
    refund: REFUND_STD,
    internal: { fulfilmentCost: 42, paymentFeePct: 3, minContributionMargin: 35 },
  },

  /* ---------------- AUTOMATE ---------------- */
  {
    id: "automate-workflow",
    slug: "workflow-automation",
    categorySlug: "automate",
    name: "Workflow Automation",
    tagline: "Stop doing it by hand",
    description: "Automate a repetitive task — leads into your CRM, orders into a sheet, notifications where you need them.",
    icon: "workflow",
    startingPrice: 120,
    startingCadence: "one-time",
    availability: "coming_soon",
    deliveryEstimate: "2–5 days",
    packages: [
      { id: "automation", name: "One Automation", price: 120, cadence: "one-time", summary: "One workflow, automated.", deliveryEstimate: "2–5 days", features: ["One end-to-end workflow", "Connects your existing tools", "Tested and documented"] },
    ],
    included: ["One automated workflow", "Documentation of how it works"],
    excluded: ["Third-party tool subscription costs", "Custom software builds (see Apps)"],
    refund: REFUND_STD,
    internal: { fulfilmentCost: 60, paymentFeePct: 3, minContributionMargin: 45 },
  },
  {
    id: "automate-integrations",
    slug: "integrations",
    categorySlug: "automate",
    name: "Integrations",
    tagline: "Make your tools talk",
    description: "Connect the apps you already use so data flows automatically — fewer copy-pastes, fewer mistakes.",
    icon: "plug",
    startingPrice: 150,
    startingCadence: "one-time",
    availability: "coming_soon",
    deliveryEstimate: "3–5 days",
    packages: [
      { id: "integration", name: "Integration", price: 150, cadence: "one-time", summary: "Two tools, connected.", deliveryEstimate: "3–5 days", features: ["Connect two systems", "Field mapping", "Tested and monitored"] },
    ],
    included: ["Integration between your tools", "Testing and handover"],
    excluded: ["Tool subscription fees", "Unsupported/legacy systems without an API"],
    refund: REFUND_STD,
    internal: { fulfilmentCost: 75, paymentFeePct: 3, minContributionMargin: 55 },
  },

  /* ---------------- DOMAINS & HOSTING ---------------- */
  {
    id: "domains-email",
    slug: "business-email",
    categorySlug: "domains",
    name: "Business Email",
    tagline: "Look professional in the inbox",
    description: "A professional email address on your own domain — set up and ready to use.",
    icon: "mail",
    startingPrice: 5,
    startingCadence: "monthly",
    availability: "coming_soon",
    deliveryEstimate: "Same day",
    packages: [
      { id: "email", name: "Pro Inbox", price: 5, cadence: "monthly", summary: "you@yourbusiness.com", deliveryEstimate: "Same day", features: ["Mailbox on your domain", "Webmail + app access", "Spam protection"] },
    ],
    included: ["One professional mailbox", "Setup on your domain"],
    excluded: ["Domain cost (see Domain & Hosting)", "Large shared-mailbox plans"],
    refund: REFUND_STD,
    internal: { fulfilmentCost: 1, hostingCost: 2, paymentFeePct: 3, renewalCost: 3, minContributionMargin: 1 },
  },
];
