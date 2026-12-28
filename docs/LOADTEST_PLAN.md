# Start50 — Pre-Advertising Load + End-to-End Test (run sheet)

The gate before paid ads. Two stages, 50 unique guest customers each, fired **simultaneously**
at the deployed site, covering every image pathway. Watch it live in the admin dashboard.

## What it proves
| Question | How it is answered |
|---|---|
| Do 50 simultaneous builds all succeed? | Harness summary: ok/fail, p50/p95/max latency |
| Does any build hit Vercel's 300s cap? | Harness "Danger" line (>240s, >300s) |
| Do the images match each business? | `check-relevance.mts` — Haiku vision scores every hero 0–5 |
| Is every generated image kept? | Harness prints image-library size before → after |
| Does payment → live link work at scale? | Stage 1: 50 Stripe **test** charges, 50 live links |
| Do chat edits + premium images work under load? | Stage 2: edit on all 50, premium (Soul) on ~9 |

## Image pathways covered
1. **Cold niche → live Higgsfield generation** — 30 novel businesses (mezcal, neon signs, falconry…).
2. **Matched niche → library reuse** — 20 seeded businesses (coffee, dosa, pizza, jewellery…).
3. **Chat edit** — Stage 2, every customer.
4. **Premium image request (Higgsfield Soul)** — Stage 2, roughly 1 in 6 customers.

## Setup (once)
1. `START50_TEST_KEY` must be set in Vercel production **and** in `.env.local` (same value).
2. Open the admin dashboard (reads the key from `.env.local`, never prints it) and note the
   **Image library** number:
   ```
   powershell -ExecutionPolicy Bypass -File scripts\open-admin.ps1
   ```
3. Open the Stripe dashboard in **Test mode** → Payments.

## Run
All commands from the repo root, in a terminal.

**Stage 2 first — no charges; it also warms the library so Stage 1 is faster.**
```
npx tsx scripts/loadtest-journey.mts --stage preview --n 50 --c 50
```
Each customer runs build → chat edit → (1 in 6) premium images as **separate requests**, like the
real product. Refresh the admin page: 50 `preview` rows appear, the library count climbs.

**Relevance check on those 50.**
```
npx tsx scripts/check-relevance.mts --n 50 --status preview
```

**Stage 1 — real Stripe test charges, sites published live.**
```
npx tsx scripts/loadtest-journey.mts --stage paid --n 50 --c 50
```
Refresh admin: 50 `live` rows with order ids. Stripe test dashboard: 50 × US$50.00 payments.

**Relevance check on the paid 50.**
```
npx tsx scripts/check-relevance.mts --n 50 --status live
```

**Manual hosted-checkout spot-check (3–5 times).** On start50.co: build a site → Continue to
checkout → pay on Stripe's hosted page with test card `4242 4242 4242 4242` (any future expiry,
any CVC) → confirm the "Your website is live" link works and the row appears in admin.

## Pass criteria
- 50/50 ok in each stage; 0 builds over 240s.
- Admin shows 50 preview + 50 live; Stripe test dashboard shows 50 payments.
- Image library grew (every generated image indexed).
- Relevance mean ≥ 4.0/5 and no more than ~10% of sites flagged (<3).

## Expected cost (test-mode; no real money moves)
- Claude API ≈ US$27 (100 builds + 50 edits + relevance scoring).
- Higgsfield ≈ US$11 (cold builds on Muse + ~9 premium Soul sets) — all kept in the library.
- Stripe: US$0 (test mode). Vercel: included in Pro.

## Smoke results (29 Dec, 3 preview + 1 paid)
- build 72–83s · chat edit 125–161s · premium images 53s — all separate requests, all under 300s.
- Stripe test charge US$50.00 `succeeded`, `livemode: false`; site published live.
- Library grew +28 from one cold build + one premium set; a matched build generated 0.
- Relevance: mezcal 5/5, coffee 5/5, tiki bar 5/5; South Indian 3–4/5 (seed images show thali,
  not dosa — watch this in the full run).

## Known limits (measured 29 Dec)
- A chat edit rewrites the whole site and takes ~2–2.5 minutes; under a burst it has the least
  headroom of any step. Worth optimising before heavy traffic.
- Anthropic org concurrent-request limit ≈ 25. Beyond that the admission gate makes builds
  **wait and succeed** (50-burst: 50/50 ok, p95 163s, max 181s). A sustained spike far past
  this returns a friendly "high demand" message rather than a timeout.
- For much heavier ad traffic the next step is an async job queue (out of scope here).

## Teardown
- Test rows are identifiable: guest emails `loadtest+NN@start50.co` (live) and status `preview`.
- To close the test surface: remove or rotate `START50_TEST_KEY` in Vercel and redeploy — both
  `/api/test-build` and `/admin` then return 404.
