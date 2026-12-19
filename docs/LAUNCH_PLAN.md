# Start50 — Launch Plan (auto-builder → closed beta → Instagram)

**Goal:** a real automated builder where a customer describes their idea, pays, and gets
a live website at `<name>.start50.app` in ~minutes, then edits it themselves by chat.
Prove it with 5–6 real-paying beta users (friends), then launch publicly on Instagram.

**The product is the automation.** Manual fulfilment can't deliver "30 min + self-serve
edits + 24/7", so we build the generator first. Start50 is **not** Lovable: the LLM fills
**our** templates with content/config — it does not write arbitrary code.

---

## Architecture (the simplification that makes this reachable)

A customer's "site" is **one row of content JSON** (`lib/generator/site-schema.ts`),
not a separately deployed app.

1. **Generate** — Claude API turns the customer's idea + Quick Launch answers into a
   `GeneratedSite` object (validated against the schema).
2. **Store** — that object is saved in Supabase, keyed by the customer's `slug`.
3. **Render** — one multi-tenant Next.js renderer serves `<slug>.start50.app` by loading
   that row and painting a template we control. **No per-site build or deploy.**
4. **Edit** — in the portal the customer chats a change; Claude returns an updated
   `GeneratedSite`; we save it; the live site reflects it on next load — **instantly**.

Consequences: no untrusted-code sandbox, no deploy queue, **no Railway for v1**.
(Railway + a sandbox only return if sites ever need custom code beyond templates.)

---

## Phases

### Phase 1 — Frontend (DONE)
Marketing site, marketplace, guest checkout, order flow (Stages 1–4).

### Phase 1.5 — Auto-builder + closed beta  ← WE ARE HERE
- **A. Site content schema** — the LLM↔template contract. *(done: `lib/generator/site-schema.ts`)*
- **B. Order persistence** — Supabase stores orders + site content. *(schema: `supabase/migrations/0001_orders.sql`)*
- **C. Templates** — build 1 polished business-website template (then "bold"/"minimal").
- **D. Generator** — Claude API call: idea + answers → validated `GeneratedSite`.
- **E. Renderer** — multi-tenant app serving `<slug>.start50.app` from the DB.
- **F. Portal** — order status + **chat-to-edit** the live site + confirmation email (Resend).
- **G. Payments (beta)** — real **PayNow** for the 5–6 friends.
- **H. Closed beta** — 5–6 friends build + pay + edit for real; fix what breaks.

### Phase 2 — Public launch
Sole-prop (ACRA) + **Stripe** automated cards, custom domains for customers,
admin/fulfilment view, abandoned-cart recovery. **Then** Instagram launch + (later) ads.

### Phase 3 — Level up
Swap the content-generation model for a **self-hosted open-weight LLM** (Qwen-Coder /
DeepSeek / Llama-class on GPU) to cut per-build cost at volume. Optional Railway +
sandbox if sites graduate to custom code.

---

## Who owns what (Phase 1.5)

| Step | Owner | Status |
|------|-------|--------|
| Site content schema | Claude | ✅ done |
| Order + content DB | Claude | 🟡 schema written |
| First template | Claude | ⬜ |
| Generator (Claude API) | Claude | ⬜ |
| Multi-tenant renderer | Claude | ⬜ |
| Portal: status + chat-edit + email | Claude | ⬜ |
| Supabase + Resend + Anthropic API key | **Founder** | ⏳ to do |
| Confirm domain + set `*.start50.app` DNS | **Founder** + Claude | ⬜ |
| PayNow for beta | **Founder** | ⬜ |
| Invite 5–6 beta friends | **Founder** | ⬜ |
| Sole-prop + Stripe (parallel, for public launch) | **Founder** | ⬜ |

---

## Founder to-do (unblocks the build)

1. **Supabase** → supabase.com → free project → Project Settings → API → copy
   **Project URL**, **anon public key**, **service_role key**.
2. **Resend** → resend.com → free signup → create an **API key**.
3. **Anthropic API key** → platform.claude.com (Claude Console — a separate account from
   claude.ai; this powers the generator) → create an **API key**. *(Product use needs the
   API, not your claude.ai seats. Billed per token; a handful of beta builds is cents.)*
4. Tell me your **custom domain** (e.g. `start50.app` / `.co` / `.com`) so I can set up
   `*.<domain>` wildcard DNS for customer sites.

*Cost: Supabase + Resend free; Anthropic API ≈ cents for the beta. Sole-prop
(~S$115 ACRA) + Stripe are a parallel track for the public launch, not the beta.*
