# Start50 — Concept, Status & Plan (for review)

*A working summary to pressure-test the concept. Pre-launch, 0 customers — status below is deliberately honest so gaps are easy to spot.*

---

## 1. What Start50 is

An **AI website builder + digital-services marketplace** for small businesses, solopreneurs and startups.

**Flagship offer:** describe your business → get a **live, multi-page, custom website for US$50 in ~30 minutes**, then **refine it by chatting** (change copy, add pages, switch the look). After that, a **customer portal** lets you grow the site and buy more services (domains, store, SEO, apps, etc.).

It is **not a fixed-template tool.** The site is generated from the customer's own description, so each one is bespoke — but it stays easy to edit because editing = talking to the builder.

---

## 2. Who it's for / positioning

- **Target:** Singapore/SEA SMEs, solopreneurs, early startups; global marketplace buyers; Western SMEs via outbound.
- **Positioning:** cheapest-in-market, full-stack (web, apps, commerce, SEO/GEO, content, design, basic testing), fast, **AI-built but human-upgradable**.
- **Promise:** "From Idea to Income, Faster." — $50, 30 minutes.

---

## 3. The core idea / what makes it different

1. **Render-from-data AI builder** — the AI writes the *content and structure* of a real multi-page site (not code, not lorem), rendered into one of several polished "looks." The customer refines by chat.
2. **Paid features "unlock" the builder** — adding an extra page, a shop section, or other features is a small paid add-on that *turns that capability on in the builder* so the customer can keep editing it themselves.
3. **Two tiers of help** — the **$50 Standard** is fully automated; a **Business** upgrade is **human-assisted** (we build the harder stuff).
4. **A real portal, not just a site** — the customer's profile is their home base: account, payments, products, site configurations, buy a domain, manage DNS, import their own Git code, connect payment gateways, etc.

---

## 4. The customer journey (the requirements we're building to)

**Entry** — pick a template (= their industry: café, store, portfolio, services…) **or** just describe their idea. **No login required to start.**

**Two doors:**
- **Sign in** (Google / Facebook / Microsoft / email) → full **Portal/UI**.
- **Guest checkout** → a **return link emailed to them** to come back and **create an account** → same Portal.

**Builder journey (guest or signed-in):** template/idea → **builder generates the site** → chat to refine → choose the look → done.

**In-UI upgrades (from inside their own site):**
- **Add small features automatically at low cost** — extra pages, an ecommerce store section, more sections — paying unlocks the feature in the builder.
- **Upgrade $50 Standard → Business site** — *human-assisted* (not fully automated).

**The Portal (profile = their whole journey with Start50):** tabs for Account, Payments, Products, Configurations, Import Git code, Buy domain, DNS records, Payment-gateway integrations, and more.

---

## 5. Architecture & stack

**Builder design:** the AI fills a strict, typed **content contract**; that data renders into swappable visual "skins." Because the AI never writes executable code, there's **no untrusted-code risk** — a key safety and reliability choice. Adding a new look = one template file. Editing a site = regenerating the data from a chat instruction (existing images preserved).

**Stack (nothing else needed):**

| Need | Service |
|---|---|
| Host the app (UI + server/API) | **Vercel** |
| Database + accounts/auth (incl. Google/FB/Microsoft/email) + file storage | **Supabase** |
| Payments | **Stripe** (developer/test mode now → live after business registration) |
| The AI builder engine | **Claude API** |
| Guest-return emails; later domains/DNS | Email (e.g. Resend) + a registrar API — added when needed |

- **No separate CRM** — customer records live in Supabase. (A CRM is a sales/marketing tool, not needed to run the product.)
- **No Railway** — only needed if site-generation outgrows Vercel's limits and needs a background worker/queue; not now.

---

## 6. What's actually built and working today (honest status)

**Built:**
- **Public marketing site** — home, pricing, how-it-works, about, contact (working form), solutions, FAQ, help, partners, templates, blog, 6 legal pages.
- **Ad landing pages** with UTM/click tracking; analytics layer wired but **inert** until keys added.
- **Marketplace** — a typed catalogue of **18 services across 9 categories**, single source of truth; internal cost/margin fields kept **off** the public site (verified).
- **Purchasing flow** — Quick Launch (4-step $50 flow) + Custom Build configurator, **guest checkout**, cart, order review (one-time vs recurring, ETA), **sandbox payment**, order tracking timeline.
- **The AI builder** — working engine, **4 looks**, **chat-refine**, auto-trim + self-repair (builds don't crash on long AI text), content-rich multi-page output, logo support, and a **branded "Building your website" screen**.
- **Domains** start50.co (canonical) + start50.io live, pointed at the project.

**Honest gaps (not yet done):**
- The **public site still shows the OLD static site** — the new platform is built but **not promoted to production** yet (owner's call).
- The **builder is a prototype** — **not yet wired into the buy journey** (clicking a template today goes to an order form, not the builder).
- **Payments are sandbox**; **accounts and the Portal are not built**; **auth is not built**.
- **Pre-launch, 0 customers.** No fabricated reviews/stats (policy).

---

## 7. The plan (phases ahead)

1. **Easy guest journey** — template/idea → **builder (seeded by industry)** → chat/build → **in-UI "Add features" + "Upgrade to Business"** → **Stripe test checkout**. (Needs nothing external; it's what a Meta-ad visitor experiences.)
2. **Accounts + Portal** — Supabase auth (social + email), guest→email-link→account, and the Portal with all tabs (real DB).
3. **Real integrations** — Stripe live, domain purchase + DNS, Git import, payment gateways, transactional email.
4. **Launch** — promote the platform to production (start50.co), then acquire via Meta ads.

---

## 8. Known risks & honest limitations

- **Unit economics of $50:** a one-off $50 must cover AI generation + hosting + domain allowance + support + Stripe fees. Margin is thin on the flagship — **the model depends on add-ons, upgrades and recurring revenue** (renewals/hosting). Worth stress-testing.
- **"Auto-add ecommerce"** today means adding **shop pages/sections**; a *real working store* (cart, inventory, live payments) needs a commerce backend — later.
- **Build performance:** the builder runs as serverless functions; long builds could hit timeouts and may later need a queue/worker.
- **Differentiation:** the AI-site space is crowded (Wix ADI, Durable, Framer AI, Hostinger AI, 10Web, Lovable, b12, etc.). The pitch must be crisp on *why cheaper/faster/better* and *who exactly* it wins.
- **Trust:** new brand, no track record, no social proof (and we won't fake it) — needs a credibility plan.
- **Support load:** human-assisted Business upgrades don't scale without process/people.
- **Legal/payments:** live payments require a registered sole-prop/company + verified Stripe (in progress).

---

## 9. Questions for the council

1. **Is the wedge right?** One-off $50 auto-site + paid feature-unlocks + human Business upgrade — or should the flagship be **subscription** (hosting/renewal) with the build as the hook?
2. **Sharpest differentiator** vs the AI-site incumbents — is "cheapest full-stack + a real portal + human upgrade path" enough, or what would be?
3. **Portal scope for v1** — buy-domain / DNS / Git-import / payment-gateways is ambitious. What's the MVP cut that still feels complete?
4. **Add-on pricing** — sensible anchors for extra pages, store, features, and the Business upgrade?
5. **Retention & monetization** — what keeps a customer paying after the $50 (renewals, care plans, growth services)? What are we missing?
6. **Go-to-market** — is Meta ads the right first channel for this price point and audience, or is marketplace/outbound stronger?
7. **Anything structurally missing** from the concept or the journey?
