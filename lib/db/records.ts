import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { liveDomainsForSlug } from "@/lib/domains/store";
import { createClient } from "@/lib/supabase/server";
import { summarize } from "@/lib/checkout/summary";
import type { CartItem, Customer, Order, TimelineEntry } from "@/lib/checkout/types";
import type { GeneratedSite } from "@/lib/generator/site-schema";

export function newOrderId() {
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const t = Date.now().toString(36).slice(-4).toUpperCase();
  return `ST-${t}${rand}`;
}

/** A clean, unique URL slug for a published site: slug(business name) + short suffix. */
function makePublicSlug(businessName: string): string {
  const base = (businessName || "site")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "site";
  const suffix = Math.random().toString(36).slice(2, 8);
  return `${base}-${suffix}`;
}

/** Build the full Order object (pure — no persistence). */
export function buildOrder(
  items: CartItem[],
  customer: Customer,
  opts: { paymentRef: string; sandbox: boolean; /** Instant website: already built, published on payment. */ live?: boolean },
): Order {
  const s = summarize(items);
  const now = new Date().toISOString();
  const timeline: TimelineEntry[] = [
    { state: "payment_pending", at: now, note: opts.sandbox ? "Sandbox checkout started" : "Checkout started" },
    { state: "paid", at: now, note: opts.sandbox ? "Sandbox payment confirmed — no card charged" : "Payment confirmed" },
    ...(opts.live
      ? ([
          { state: "building", at: now, note: "Website built" },
          { state: "live", at: now, note: "Website published" },
        ] as TimelineEntry[])
      : ([{ state: "queued", at: now, note: "Your order is in the queue" }] as TimelineEntry[])),
  ];
  return {
    id: newOrderId(),
    createdAt: now,
    customer,
    items,
    dueToday: s.dueToday,
    tax: s.tax,
    recurring: s.recurring,
    currency: "USD",
    state: opts.live ? "live" : "queued",
    timeline,
    paymentRef: opts.paymentRef,
    sandbox: opts.sandbox,
  };
}

/**
 * Persist an order (+ its generated site) to Supabase, linked to the signed-in user if
 * any. The site is PUBLISHED immediately (status "live") with a public URL slug, so the
 * customer gets a working link to their site the moment payment clears. Returns the
 * public slug (null when there is no site).
 */
export async function saveOrder(
  order: Order, site: GeneratedSite | null, skin: string | null,
): Promise<{ publicSlug: string | null; userId: string | null }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const userId = user?.id ?? null;
  const email = user?.email ?? order.customer.email ?? null;

  const admin = createAdminClient();
  const { error } = await admin.from("orders").insert({
    id: order.id, user_id: userId, email, state: order.state, sandbox: order.sandbox, data: order,
  });
  if (error) throw new Error(error.message);

  if (!site) return { publicSlug: null, userId };

  const publicSlug = makePublicSlug(site.businessName);
  const published: GeneratedSite = { ...site, publicSlug };
  await admin.from("sites").insert({
    user_id: userId, email, order_id: order.id,
    business_name: site.businessName, skin, data: published, status: "live",
  });
  return { publicSlug, userId };
}

/* ───────────────────────── template sample sites ───────────────────────── */

/** The stored sample site every template of an industry is previewed with. */
export async function getSampleSite(industryId: string): Promise<GeneratedSite | null> {
  const admin = createAdminClient();
  const { data } = await admin.from("sites").select("data")
    .eq("status", "sample").eq("data->>publicSlug", `sample-${industryId}`).limit(1).maybeSingle();
  return (data?.data as GeneratedSite | undefined) ?? null;
}

/** Industry ids that have a sample site — only their templates can be previewed and listed. */
export async function listSampleIndustries(): Promise<Set<string>> {
  const admin = createAdminClient();
  const { data } = await admin.from("sites").select("slug:data->>publicSlug").eq("status", "sample").limit(1000);
  return new Set(((data ?? []) as { slug: string | null }[]).map((r) => (r.slug ?? "").replace(/^sample-/, "")).filter(Boolean));
}

/** Store (or replace) an industry's sample site. Status "sample" is never served at /s/. */
export async function saveSampleSite(industryId: string, site: GeneratedSite): Promise<void> {
  const admin = createAdminClient();
  const slug = `sample-${industryId}`;
  await admin.from("sites").delete().eq("status", "sample").eq("data->>publicSlug", slug);
  const { error } = await admin.from("sites").insert({
    user_id: null, email: null, order_id: null,
    business_name: site.businessName, skin: null, data: { ...site, publicSlug: slug }, status: "sample",
  });
  if (error) throw new Error(error.message);
}

/* ───────────────────────── account claim (guest purchase → owner account) ───────────────────────── */

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

/** A fresh one-time claim token and the hash to store with the order. */
export function newClaim(): { token: string; hash: string } {
  const token = randomBytes(24).toString("hex");
  return { token, hash: sha256(token) };
}

function tokenMatches(order: Order, token: string): boolean {
  const want = order.claim?.hash;
  if (!want || !token) return false;
  const a = Buffer.from(sha256(token));
  const b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}

export type ClaimInfo = {
  valid: boolean;            // the token matches this order
  ownerId: string | null;    // set once an account owns the order
  email: string | null;      // the email given at checkout
  businessName: string | null;
  publicSlug: string | null;
};

/** What the welcome step needs to know about an order + token (reveals nothing unless valid). */
export async function getClaimInfo(orderId: string, token: string): Promise<ClaimInfo> {
  const admin = createAdminClient();
  const { data } = await admin.from("orders").select("user_id, email, data").eq("id", orderId).maybeSingle();
  const order = data?.data as Order | undefined;
  if (!order || !tokenMatches(order, token)) return { valid: false, ownerId: null, email: null, businessName: null, publicSlug: null };
  const { data: siteRow } = await admin.from("sites").select("business_name, data").eq("order_id", orderId).limit(1).maybeSingle();
  return {
    valid: true,
    ownerId: (data!.user_id as string | null) ?? null,
    email: (data!.email as string | null) ?? order.customer.email ?? null,
    businessName: (siteRow?.business_name as string | null) ?? null,
    publicSlug: (siteRow?.data as GeneratedSite | undefined)?.publicSlug ?? null,
  };
}

/** Who owns an order (null = still an unclaimed guest purchase). */
export async function getOrderOwner(orderId: string): Promise<string | null> {
  const admin = createAdminClient();
  const { data } = await admin.from("orders").select("user_id").eq("id", orderId).maybeSingle();
  return (data?.user_id as string | null) ?? null;
}

/**
 * Attach a guest purchase (order + its site) to an account. The token is single-use:
 * once an account owns the order it cannot be claimed by a different one.
 */
export async function claimOrder(orderId: string, token: string, userId: string): Promise<"ok" | "already-yours" | "invalid" | "taken"> {
  const admin = createAdminClient();
  const { data } = await admin.from("orders").select("user_id, data").eq("id", orderId).maybeSingle();
  const order = data?.data as Order | undefined;
  if (!order || !tokenMatches(order, token)) return "invalid";
  const owner = (data!.user_id as string | null) ?? null;
  if (owner) return owner === userId ? "already-yours" : "taken";
  const claimed: Order = { ...order, claim: { hash: order.claim!.hash, usedAt: new Date().toISOString() } };
  // "is user_id null" makes the claim atomic: a second, concurrent claim updates nothing.
  const { data: upd, error } = await admin.from("orders").update({ user_id: userId, data: claimed })
    .eq("id", orderId).is("user_id", null).select("id");
  if (error) throw new Error(error.message);
  if (!upd?.length) return "taken";
  await admin.from("sites").update({ user_id: userId }).eq("order_id", orderId);
  return "ok";
}

/* ───────────────────────── owner editing of a published site ───────────────────────── */

/** A site row, only if this account owns it. */
export async function getOwnedSite(siteId: string, userId: string): Promise<SiteRow | null> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("sites")
    .select("id,business_name,skin,status,order_id,created_at,data")
    .eq("id", siteId).eq("user_id", userId).maybeSingle();
  return (data as SiteRow | null) ?? null;
}

/** Publish an owner's edited site in place (same address). Slug and edit counter are preserved. */
export async function saveOwnedSite(siteId: string, userId: string, site: GeneratedSite): Promise<void> {
  const row = await getOwnedSite(siteId, userId);
  if (!row) throw new Error("Site not found.");
  // Account state kept beside the content (never written by the browser or the model).
  const prev = row.data as GeneratedSite & SiteAccountState;
  const next = { ...site, publicSlug: prev.publicSlug, editLog: prev.editLog, usage: prev.usage, hosting: prev.hosting, inbox: prev.inbox };
  const admin = createAdminClient();
  const { error } = await admin.from("sites")
    .update({ data: next, business_name: site.businessName, skin: site.design?.personality ?? row.skin })
    .eq("id", siteId).eq("user_id", userId);
  if (error) throw new Error(error.message);
  // Old and new page lists: a removed page must stop being served too.
  if (prev.publicSlug) await refreshPublishedSite(prev.publicSlug, [...new Set([...(prev.pages ?? []), ...site.pages].map((p) => p.path))]);
}

/** Account state stored in a site row beside its content. */
export type SiteAccountState = {
  editLog?: { day: string; n: number };
  /** Paid allowances used so far. */
  usage?: { extraEdits?: number; premiumRuns?: number };
  /** Cache of the hosting paid-through date (the paid orders are the source of truth). */
  hosting?: { paidThrough: string };
  /** When the owner last opened the messages from their contact form. */
  inbox?: { readAt: string };
};

/**
 * Count one AI edit: first against the site's free daily allowance, then against paid edit
 * credits (`paidCredits` = credits bought for this site). False when both are used up.
 */
export async function takeEditAllowance(siteId: string, userId: string, perDay: number, paidCredits = 0): Promise<boolean> {
  const row = await getOwnedSite(siteId, userId);
  if (!row) return false;
  const data = row.data as GeneratedSite & SiteAccountState;
  const today = new Date().toISOString().slice(0, 10);
  const used = data.editLog?.day === today ? data.editLog.n : 0;
  const admin = createAdminClient();
  if (used < perDay) {
    await admin.from("sites").update({ data: { ...data, editLog: { day: today, n: used + 1 } } }).eq("id", siteId).eq("user_id", userId);
    return true;
  }
  const extraUsed = data.usage?.extraEdits ?? 0;
  if (extraUsed >= paidCredits) return false;
  await admin.from("sites").update({ data: { ...data, usage: { ...data.usage, extraEdits: extraUsed + 1 } } }).eq("id", siteId).eq("user_id", userId);
  return true;
}

/** Record one used premium photo run. */
export async function takePremiumRun(siteId: string, userId: string): Promise<void> {
  const row = await getOwnedSite(siteId, userId);
  if (!row) return;
  const data = row.data as GeneratedSite & SiteAccountState;
  const admin = createAdminClient();
  await admin.from("sites")
    .update({ data: { ...data, usage: { ...data.usage, premiumRuns: (data.usage?.premiumRuns ?? 0) + 1 } } })
    .eq("id", siteId).eq("user_id", userId);
}

/** Keep the cached paid-through date in the site row in step with the paid orders. */
export async function cacheHostingPaidThrough(siteId: string, paidThrough: string): Promise<void> {
  const admin = createAdminClient();
  const { data: row } = await admin.from("sites").select("data").eq("id", siteId).maybeSingle();
  if (!row) return;
  const data = row.data as GeneratedSite & SiteAccountState;
  if (data.hosting?.paidThrough === paidThrough) return;
  await admin.from("sites").update({ data: { ...data, hosting: { paidThrough } } }).eq("id", siteId);
  if (data.publicSlug) await refreshPublishedSite(data.publicSlug, data.pages?.map((p) => p.path) ?? []);
}

/** Mark the owner's inbox as read up to now. */
export async function markInboxRead(siteId: string, userId: string): Promise<void> {
  const row = await getOwnedSite(siteId, userId);
  if (!row) return;
  const admin = createAdminClient();
  await admin.from("sites").update({ data: { ...row.data, inbox: { readAt: new Date().toISOString() } } }).eq("id", siteId).eq("user_id", userId);
}

/**
 * Published pages are cached at the edge. After a site changes, drop its cached pages so
 * visitors see the new version at once. Only possible from an action or route handler; when
 * called while a page is rendering it does nothing and the cache refreshes by itself within
 * ten minutes.
 */
export async function refreshPublishedSite(slug: string, pagePaths: string[]): Promise<void> {
  try {
    // The same pages are also served on the owner's own domain, when they have one.
    const domains = await liveDomainsForSlug(slug).catch(() => [] as string[]);
    for (const base of [`/s/${slug}`, ...domains.map((d) => `/d/${d}`)]) {
      revalidatePath(base);
      for (const p of pagePaths) if (p !== "/") revalidatePath(`${base}${p}`);
    }
  } catch { /* rendering: time-based refresh covers it */ }
}

/** Fetch a PUBLISHED site by its public URL slug (for the public /s/[slug] page).
 *  Serves "live" (paid) and "preview" (unpaid draft) sites — a preview is reachable only
 *  by its unguessable slug and is never listed publicly. */
export async function getPublishedSite(slug: string): Promise<GeneratedSite | null> {
  return (await getPublishedSiteRow(slug))?.site ?? null;
}

/** The published site plus what is needed to decide whether its hosting has lapsed. */
export async function getPublishedSiteRow(
  slug: string,
): Promise<{ site: GeneratedSite; status: string; createdAt: string; paidThrough: string | null } | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("sites")
    .select("data, status, created_at")
    .eq("data->>publicSlug", slug)
    .in("status", ["live", "preview"])
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  // The visitor's browser receives the site content only, never the account state beside it.
  const { editLog: _e, usage: _u, hosting, inbox: _i, ...site } = data.data as GeneratedSite & SiteAccountState;
  return { site: site as GeneratedSite, status: data.status as string, createdAt: data.created_at as string, paidThrough: hosting?.paidThrough ?? null };
}

/**
 * Persist an UNPAID preview (draft) site via the admin client: a `sites` row with
 * status "preview", a public slug, and no order. Reachable only by its unguessable slug
 * (never listed publicly). Used by the guarded test endpoint for the no-Stripe stage so a
 * built-but-not-purchased site can be viewed on the web.
 */
export async function savePreviewSite(site: GeneratedSite, skin: string | null): Promise<string> {
  const admin = createAdminClient();
  const publicSlug = makePublicSlug(site.businessName);
  const published: GeneratedSite = { ...site, publicSlug };
  const { error } = await admin.from("sites").insert({
    user_id: null, email: null, order_id: null,
    business_name: site.businessName, skin, data: published, status: "preview",
  });
  if (error) throw new Error(error.message);
  return publicSlug;
}

/** The public slug of the site attached to an order (for showing the live URL on the receipt). */
export async function getOrderSiteSlug(orderId: string): Promise<string | null> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("sites")
    .select("data")
    .eq("order_id", orderId)
    .limit(1)
    .maybeSingle();
  return (data?.data as GeneratedSite | undefined)?.publicSlug ?? null;
}

/** Replace a stored site's content in place (keeps its slug + status). Used by the guarded
 *  test endpoint to apply a chat edit / premium image pass to a saved preview draft. */
export async function updateSiteBySlug(slug: string, site: GeneratedSite): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin
    .from("sites")
    .update({ data: { ...site, publicSlug: slug }, business_name: site.businessName })
    .eq("data->>publicSlug", slug);
  if (error) throw new Error(error.message);
  await refreshPublishedSite(slug, site.pages.map((p) => p.path));
}

export async function getOrder(id: string): Promise<Order | null> {
  const admin = createAdminClient();
  const { data, error } = await admin.from("orders").select("data").eq("id", id).maybeSingle();
  if (error || !data) return null;
  return data.data as Order;
}

export type SiteRow = {
  id: string;
  business_name: string | null;
  skin: string | null;
  status: string;
  order_id: string | null;
  created_at: string;
  data: GeneratedSite;
};

/** Orders + sites for the signed-in user (RLS-scoped). Claims any matching guest rows first. */
export async function getUserRecords(): Promise<{ orders: Order[]; sites: SiteRow[] }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { orders: [], sites: [] };

  if (user.email) {
    const admin = createAdminClient();
    await admin.from("orders").update({ user_id: user.id }).is("user_id", null).eq("email", user.email);
    await admin.from("sites").update({ user_id: user.id }).is("user_id", null).eq("email", user.email);
  }

  const [{ data: orders }, { data: sites }] = await Promise.all([
    supabase.from("orders").select("data").order("created_at", { ascending: false }),
    supabase.from("sites").select("id,business_name,skin,status,order_id,created_at,data").order("created_at", { ascending: false }),
  ]);

  return {
    orders: (orders ?? []).map((r) => (r as { data: Order }).data),
    sites: (sites ?? []) as SiteRow[],
  };
}
