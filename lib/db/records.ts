import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { summarize } from "@/lib/checkout/summary";
import type { CartItem, Customer, Order, TimelineEntry } from "@/lib/checkout/types";
import type { GeneratedSite } from "@/lib/generator/site-schema";

function newOrderId() {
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
export async function saveOrder(order: Order, site: GeneratedSite | null, skin: string | null): Promise<string | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const userId = user?.id ?? null;
  const email = user?.email ?? order.customer.email ?? null;

  const admin = createAdminClient();
  const { error } = await admin.from("orders").insert({
    id: order.id, user_id: userId, email, state: order.state, sandbox: order.sandbox, data: order,
  });
  if (error) throw new Error(error.message);

  if (!site) return null;

  const publicSlug = makePublicSlug(site.businessName);
  const published: GeneratedSite = { ...site, publicSlug };
  await admin.from("sites").insert({
    user_id: userId, email, order_id: order.id,
    business_name: site.businessName, skin, data: published, status: "live",
  });
  return publicSlug;
}

/** Fetch a PUBLISHED site by its public URL slug (for the public /s/[slug] page).
 *  Serves "live" (paid) and "preview" (unpaid draft) sites — a preview is reachable only
 *  by its unguessable slug and is never listed publicly. */
export async function getPublishedSite(slug: string): Promise<GeneratedSite | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("sites")
    .select("data, status")
    .eq("data->>publicSlug", slug)
    .in("status", ["live", "preview"])
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  return data.data as GeneratedSite;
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
