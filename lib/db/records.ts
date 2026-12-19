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

/** Build the full Order object (pure — no persistence). */
export function buildOrder(
  items: CartItem[],
  customer: Customer,
  opts: { paymentRef: string; sandbox: boolean },
): Order {
  const s = summarize(items);
  const now = new Date().toISOString();
  const timeline: TimelineEntry[] = [
    { state: "payment_pending", at: now, note: opts.sandbox ? "Sandbox checkout started" : "Checkout started" },
    { state: "paid", at: now, note: opts.sandbox ? "Sandbox payment confirmed — no card charged" : "Payment confirmed" },
    { state: "queued", at: now, note: "Your order is in the queue" },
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
    state: "queued",
    timeline,
    paymentRef: opts.paymentRef,
    sandbox: opts.sandbox,
  };
}

/** Persist an order (+ its generated site) to Supabase, linked to the signed-in user if any. */
export async function saveOrder(order: Order, site: GeneratedSite | null, skin: string | null): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const userId = user?.id ?? null;
  const email = user?.email ?? order.customer.email ?? null;

  const admin = createAdminClient();
  const { error } = await admin.from("orders").insert({
    id: order.id, user_id: userId, email, state: order.state, sandbox: order.sandbox, data: order,
  });
  if (error) throw new Error(error.message);

  if (site) {
    await admin.from("sites").insert({
      user_id: userId, email, order_id: order.id,
      business_name: site.businessName, skin, data: site, status: "queued",
    });
  }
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
