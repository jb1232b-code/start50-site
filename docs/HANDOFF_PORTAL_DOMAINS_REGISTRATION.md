# Build handoff: locked portal, automatic domains, company registration

Written 30 Dec 2026 from a research chat, for the Start50 build chat. Nothing in this document has been built. The research chat did not read the current code, so every file or function named here is a suggestion to check against the repo, not a description of it.

## What KM decided

1. **Portal with locked features.** The customer portal shows every feature. Features the customer has not paid for are greyed and locked. Paying unlocks them. The portal is mainly a view; the aim is to automate every task as far as possible.
2. **No monthly subscriptions.** Most products are one-time (building) or annual renewal. This is a deliberate difference from Wix, Hostinger and Durable.
3. **Automatic domains.** The customer searches for a domain inside the portal, pays, and the domain is registered and connected with DNS and SSL automatically. Search runs across 2 to 3 providers in tiers, Vercel first.
4. **Company registration.** Singapore and the USA first. Identity check (KYC), a search for existing company names and trademarks, then registration that is fully automatic, semi-automatic or manual depending on what each country allows.

## Build order

| Phase | What | Why this order |
|---|---|---|
| 1 | Locked portal with prices and the annual renewal shown | Everything else is sold through it |
| 2 | Domains on Vercel only, `.com` first | One provider, cheapest, DNS already there |
| 3 | Add Name.com, then Gandi for `.sg` | Fallback and Singapore coverage |
| 4 | Company registration as referral plus status tracking: US by partner API first, Singapore after ACRA answers | Needs outside agreements and a legal answer |

Phases 2 to 4 take real money, so they wait on live Stripe (which waits on KM's sole proprietorship). They can be built and tested in sandbox before that.

---

## Phase 1: locked portal

### Behaviour

- Every feature is a tile. A tile is in one of four states: **active** (paid, working), **locked** (not paid, can be bought now), **coming soon** (cannot be bought yet), **action needed** (paid, but waiting on the customer, for example a domain email confirmation).
- A locked tile shows its **price and billing type** ("US$19 one-time" or "US$39 a year") and one line on what it does. A greyed tile with no price reads as a broken product.
- Clicking a locked tile goes straight to checkout for that item. After payment the tile unlocks without the customer doing anything else.
- Only show a tile as locked (buyable) when the feature really works after payment. Everything else is "coming soon". This is the existing honesty rule.

### Entitlements

Unlocking must be decided on the server, from one place.

- One table, for example `entitlements`: `user_id`, `site_id` (nullable), `feature_key`, `status` (`active`, `expired`, `cancelled`), `billing` (`one_time`, `annual`), `starts_at`, `expires_at` (null for one-time), `order_id`, `stripe_ref`.
- A Stripe webhook writes the row after payment. Do not unlock from the browser's return URL alone; a customer can close the tab before it loads.
- Row-level security: a user reads only their own rows; only the server writes.
- New Supabase tables have needed an explicit `grant all ... to service_role` before (see the image-library and orders work). Check this again.
- One feature catalogue (key, name, price, billing type, status) drives both the tiles and the checkout, so prices cannot drift apart.

### Annual renewal

- The research costed a live site with a `.com` at about **US$13.64 to US$19.70 a year** (the domain at US$11.90 is most of it). A US$50 one-time sale with no renewal leaves that cost recurring with no income.
- Break-even yearly fee is about US$21 at 100 sites and US$15 at 1,000. The research suggested **US$39 a year**; US$29 also clears cost. KM has not set the price.
- **Show the renewal amount and date before the first payment**, and again in the portal. Renewal shock is the top complaint against all three rivals.
- Send a reminder email before renewal (for example 30 days and 7 days before).
- Decide and state what happens if a customer does not renew: how long the site stays up, and that the domain is theirs to transfer away. "Cancel and the site vanishes" is a named complaint against Durable.

### Open decisions for KM

- The yearly fee, and whether year one is included in the US$50.
- Grace period after a missed renewal.
- Which tiles are buyable on day one.

---

## Phase 2: domains on Vercel

### Correction to the plan

No provider registers domains without an account. Every registrar needs an account with billing. What works is **one Start50 account at each provider**; customers never create one. The only account-free step is a public lookup called RDAP, which says whether a name is taken but not its price.

### Flow

1. Customer types a name in the portal.
2. Filter taken names with RDAP (free, no account). Then ask Vercel's Registrar API for availability and price.
3. Show the result with **first-year price and renewal price side by side**.
4. Customer pays through Stripe.
5. On the payment webhook: buy the domain through Vercel's Registrar API with **the customer's contact details as registrant**.
6. Attach the domain to the Vercel project (`projectsAddProjectDomain`), check its configuration (`GET /v6/domains/{domain}/config`), and verify it (`projectsVerifyProjectDomain`). SSL is automatic and free.
7. Map the domain to the customer's site in the app (host-based routing to the same renderer that serves `/s/<slug>`).
8. Portal shows the domain as live, with its renewal date.

### Facts from the research (read 29 Dec 2026)

- One Vercel project serving all customers is the pattern Vercel documents itself. Pro allows unlimited custom domains per project (soft limit 100,000).
- Vercel's Registrar API can search, price, buy, renew, transfer in and issue transfer-out codes.
- Vercel prices: `.com` US$11.90 to register and renew.
- Vercel **cannot sell `.sg`, `.com.sg` or `.in`**.
- Some endings renew far higher than they start: `.io` US$14.99 then US$66.70; `.site` US$1.49 then US$27.00; `.store` US$1.49 then US$44.00; `.co` US$29.99 then US$24.80. Do not put these inside a flat yearly fee. Offer `.com` as the default.
- Two Vercel pages disagree on the rate limit for adding domains (100 an hour on one, 100 a minute on the other). Build a queue with retry.

### Things that cannot be fully automated

- **Email confirmation.** If the registrant email is not the Vercel team owner's, the customer must confirm it within 15 days or the domain is suspended. Show this as an "action needed" task in the portal and send reminder emails.
- **Transfer lock.** A new domain cannot be transferred to another registrar for 60 days. Say so at purchase.

### Failure handling

- Payment taken but registration fails (name bought by someone else in the gap, API error): refund automatically or offer another name. Never leave a paid order without a domain or a refund.
- Make the purchase step safe to retry, so a repeated webhook cannot buy twice.
- Renewals: charge the customer before the registrar's renewal date. If the charge fails, send reminders and do not renew at Start50's cost without a decision from KM.

### To confirm with Vercel in writing before launch

Vercel's terms (sections 12(i) and 12(iv)) prohibit reselling and "service bureau" use, and section 19.1 allows immediate termination. This conflicts with Vercel's own multi-tenant documentation. Ask Vercel:

1. Is hosting customers' sites from one Pro project permitted under the terms?
2. Is buying domains for customers through the Registrar API permitted?
3. Who is the legal registrant when the API is given the customer's contact details? (Vercel's terms say the Team Owner for team registrations; the API accepts customer details.)
4. Do API-bought domains use Vercel nameservers by default?

### Customer rights

- The customer owns the domain. Give the transfer-out code on request, from the portal if possible.
- Keep registrant details accurate; this is a registrar rule.

---

## Phase 3: more providers

### Tiers

| Tier | Provider | Covers | Notes |
|---|---|---|---|
| 1 | Vercel | `.com` and other general endings | As above |
| 2 | Name.com | Fallback for general endings, `.co`, `.io` | Full API: register, renew, pricing, DNS, transfer code. Test environment at `api.dev.name.com`. Limits 20 requests a second, 3,000 an hour. Default purchase limit US$2,500. Whether it sells `.in` or `.sg` is not confirmed; check with its TLD endpoint |
| 3 | Gandi | `.sg`, `.com.sg` | On the Singapore registry's accredited list. `.sg` S$58.33 to register, S$128.61 to renew. Prepaid credit; reseller mode by `sharing_id`; `Dry-Run` header for testing. **Its renewal API call was not confirmed; check before relying on it** |

Not suitable now:

- **Cloudflare:** its API registers but cannot renew or transfer yet.
- **Porkbun:** cheapest `.in` (US$7.83), but its terms say the API does not create a reseller relationship, and it has a US$100 a month default spend limit.
- **Namecheap, OpenSRS:** need a fixed whitelisted IP address, which Vercel functions do not have by default.

### Design rules

- **One DNS home.** Set every domain's nameservers to Vercel at purchase and manage all records through Vercel's DNS API, whichever provider sold the domain. The portal then has one DNS view.
- **Register in the customer's name.** At Name.com, leaving contacts blank makes Start50 the legal owner.
- One internal interface (search, quote, register, renew, transfer code) with a provider adapter each, in the same style as the existing payment and domain mock adapters. Store which provider holds each domain.

### `.sg` and `.com.sg`

- `.sg` is open to anyone. `.com.sg` needs a company registered (or registering) with ACRA. Foreign applicants need a local administrative contact.
- The registrant must be verified with Singpass or Corppass within 21 days, or the domain is suspended. **This step cannot be done by API.** Show it as an "action needed" task.
- Gandi can supply its own Singapore contact. Whether Start50, as a UEN holder with Corppass, can act as administrative contact is the researcher's reading of the registry's FAQ, not a stated rule. Confirm with SGNIC.

### `.in`

- The Indian registry requires identity documents, and the domain stays on hold until approved. The exact rule text was not read. Treat `.in` as "coming soon" until a provider and the rule are confirmed.

---

## Phase 4: company registration

This section is background, not legal advice.

### The hard limits

- **ACRA has no API to submit a registration.** Its API Marketplace offers three read-only services (entity information, financial information, verification). Name applications and incorporations go through the Bizfile portal with Singpass or Corppass.
- **Delaware has no API either**, and its staff review every filing. Formation companies work through registered agents.
- **Singapore licensing.** Under the Corporate Service Providers Act 2024 (in force 9 June 2025), anyone who forms companies for others as a business, files with ACRA, provides a registered address, or arranges directors or secretaries must be registered with ACRA. Acting unregistered risks a fine of up to S$50,000 and/or 2 years' jail. ACRA lists "intermediaries who only refer customers to registered CSPs" as exempt.
- **The grey area.** ACRA does not say whether selling registration under Start50's own brand and price, then passing the work to a registered provider, still counts as "only referring". **KM must put this to ACRA in writing before the Singapore paid flow is built.** Until then, Singapore is a referral with no Start50 charge for the registration itself.

### What can be automated

| Step | Singapore | US (Delaware) |
|---|---|---|
| Identity check (KYC) | Automatic by vendor or Singpass Myinfo. The registered provider must still do its own check by law | Automatic by vendor |
| Name check | Automatic pre-screen from the free "ACRA Information on Corporate Entities" dataset on data.gov.sg (updated monthly). Only the S$15 name application reserves a name, for 120 days | No API. The partner checks at filing, using fallback names |
| Trademark check | Manual. The IPOS search has no API | Pre-screen only, from USPTO bulk data. No official name-search API |
| Filing | A registered provider files in Bizfile. Start50 tracks status | Partner API order. About one week |
| Tax number | Automatic: the UEN is issued with incorporation | 1 to 2 days with a US social security number; weeks for foreign founders (by fax) |
| Bank account | Referral. The bank does its own checks | Referral. Mercury accepts non-resident founders but needs the tax number first |

### Wording rules

- A name search is never a guarantee. Say "looks available", not "available".
- "Apply in 5 minutes" is true. "Registered in 5 minutes" is not: the registry, the partner's checks, the tax number and the bank are outside Start50's control.
- Government fees are generally not refundable, and a provider must refuse customers who fail its checks. State both before payment.

### US: partner API first

- **doola Formation API:** `POST /v1/companies`, documents, webhooks, sandbox, 50 states. Takes three fallback names. Access is by demo, not self-serve. Partner ladder: affiliate link with no minimum; embedded frame at about 50 formations a month; white-label API at 100 or more. Durable embedded this API on 5 November 2026.
- **FileForms:** `POST /orders` with up to 10 fallback names; tax number can be bundled. Wholesale prices not published.
- **CorpNet:** create, update and status endpoints; token issued at partner onboarding; not yet generally available.
- None of the three documents who does the identity check. Assume Start50 must, and confirm in the contract.
- Realistic first step: an affiliate link with status shown in the portal. Move to the API when volume justifies it.
- Reference prices: Stripe Atlas US$500 including Delaware fees and first-year registered agent, then US$100 a year. Delaware corporation minimum franchise tax US$175 plus US$50 annual report. Delaware LLC yearly tax US$400 (the state's own page, found by Parallel; an older figure of US$300 also appears).
- No beneficial-ownership report is needed for US-formed companies under FinCEN's 2026 rule.

### Singapore: referral first

- Self-filing by a Singpass holder costs S$315 (S$15 name plus S$300) and is usually approved minutes after payment. For local customers, a guided "do it yourself on Bizfile" page is fast, lawful and needs no partner.
- Partner options: Sleek (affiliate page shows S$300 per conversion; foreigner packages S$2,600 to S$4,188); Osome (referral 20% of first payment, plus a branded channel programme). Aspire is a precedent: it is not the filer and routes founders to licensed partners.
- No Singapore incorporation API or documented white-label programme was found.

### Identity-check vendor

| Vendor | Per check | Minimum |
|---|---|---|
| Didit | US$0.33 | None; US$10 free credit a month |
| Stripe Identity | US$1.50 | None, **but appears limited to businesses in the UK, Japan and the US** |
| Veriff | From US$0.80 | US$49 a month |
| Sumsub | US$1.35, or US$1.85 with screening | US$149 or US$299 a month |
| Persona | Per successful check | From US$250 a month, 12-month term |

Only Didit's price is from its own documentation. Coverage of Singapore, Indian and Indonesian documents was not verified for any vendor; test before choosing. Identity documents are sensitive personal data: keep them with the vendor, store only the result and a reference, and update the privacy policy.

### Portal behaviour

- One "Register a company" tile per country, with a status timeline (details submitted, identity checked, name checked, filed, registered, tax number, bank).
- Each step shows who is doing it (Start50, the partner, the registry, the customer).
- Countries without a confirmed partner are "coming soon".

---

## What KM must do himself

1. Register the sole proprietorship and switch Stripe to live. Everything paid waits on this.
2. Write to Vercel with the four questions in Phase 2.
3. Open the provider accounts: Name.com (API access on), Gandi (reseller, prepaid credit).
4. Write to ACRA with the "own brand and price" question in Phase 4.
5. Ask doola (or FileForms) for partner terms, and Sleek or Osome for referral terms.
6. Set the yearly fee and the non-renewal grace period.

## Figures not to rely on without checking

| Item | Status |
|---|---|
| "Site live in 5 minutes" | KM's figure; not tested by the research. Time it before advertising it |
| Yearly cost per site | Assumes 500 visits a site a month, 40 requests and 3 MB a visit; Start50's real Claude model and token counts were not read |
| Vercel Asia pricing | Only the range was read |
| Legal registrant on Vercel API purchases | Sources conflict |
| Gandi renewal by API | Not confirmed |
| Name.com wholesale prices, and whether it sells `.in` or `.sg` | Not confirmed |
| `.in` identity rule | Secondary source only |
| Start50 as `.sg` administrative contact | Researcher's reading; confirm with SGNIC |
| ACRA API prices | Old page only |
| Identity-vendor prices other than Didit | Search summaries |
| Whether a Singapore Stripe account can pay out in US dollars | Not found |
| 60-day transfer lock | A cut to 30 days is approved in principle; not confirmed in force |

## Sources

Full research notes and the two reports, with a source link for every fact:

- `C:\Users\creli\.claude\reports\AI website builders study for Start50.md`
- `C:\Users\creli\.claude\reports\Start50 experience cost and registration.md`
- `C:\Users\creli\.claude\research_notes\Start50 experience cost and registration\` (see `unit_cost_and_domains.md`, `registrar_apis.md`, `company_registration.md`, `registration_apis.md`, `first_run_experience.md`)
