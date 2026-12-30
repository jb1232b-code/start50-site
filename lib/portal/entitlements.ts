import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { retrieveCheckout, stripeEnabled } from "@/lib/payments/stripe";
import { addonById } from "@/lib/content/website-addons";
import { cacheHostingPaidThrough, type SiteAccountState, type SiteRow } from "@/lib/db/records";
import type { Order } from "@/lib/checkout/types";
import {
  BASE_PAGES, EDIT_PACK_SIZE, MAX_PAGES, featureByKey, hostingStatus, paidThroughFrom,
  type SiteAccess,
} from "./features";

/* =========================================================================
   The ONE place that decides what a customer has paid for.

   A feature purchase is an order row (state "payment_pending" until Stripe
   confirms it, then "paid") carrying \`data.feature\`. What a site may use is
   worked out from its paid orders here, on the server. The browser never
   decides, and nothing unlocks from the return address alone: every unlock
   re-checks the payment with Stripe using the server's key.
   ========================================================================= */

type OrderRow = { id: string; state: string; created_at: string; data: Order };

/** Paid feature orders for one site. */
async function paidFeatureOrders(siteId: string): Promise<Order[]> {
  const admin = createAdminClient();
  const { data } = await admin.from("orders").select("data")
    .eq("state", "paid").eq("data->feature->>siteId", siteId).limit(500);
  return ((data ?? []) as { data: Order }[]).map((r) => r.data).filter((o) => o.feature);
}

/** True when the original website order already included the extra-page add-on. */
async function boughtExtraPageAtCheckout(orderId: string | null): Promise<boolean> {
  if (!orderId) return false;
  const name = addonById("extra-page")?.name;
  if (!name) return false;
  const admin = createAdminClient();
  const { data } = await admin.from("orders").select("data").eq("id", orderId).maybeSingle();
  const order = data?.data as Order | undefined;
  return !!order?.items?.some((i) => i.addOns?.some((a) => a.name === name));
}

/** What this site has paid for, and what is left of each allowance. */
export async function getSiteAccess(row: SiteRow): Promise<SiteAccess> {
  const [orders, pageAtCheckout] = await Promise.all([paidFeatureOrders(row.id), boughtExtraPageAtCheckout(row.order_id)]);
  const count = (key: string) => orders.filter((o) => o.feature!.key === key).length;
  const state = row.data as SiteRow["data"] & SiteAccountState;

  const renewals = orders.filter((o) => o.feature!.key === "hosting").map((o) => o.feature!.paidAt ?? o.createdAt);
  const paidThrough = paidThroughFrom(row.created_at, renewals);
  if (state.hosting?.paidThrough !== paidThrough && renewals.length) await cacheHostingPaidThrough(row.id, paidThrough);

  const editsBought = count("ai-edits") * EDIT_PACK_SIZE;
  const editsUsed = Math.min(state.usage?.extraEdits ?? 0, editsBought);
  const runsBought = count("premium-photos");
  const runsUsed = Math.min(state.usage?.premiumRuns ?? 0, runsBought);
  const extraPage = pageAtCheckout || count("extra-page") > 0;

  return {
    siteId: row.id,
    hosting: hostingStatus(paidThrough),
    editCredits: { bought: editsBought, used: editsUsed, left: editsBought - editsUsed },
    premiumRuns: { bought: runsBought, used: runsUsed, left: runsBought - runsUsed },
    extraPage,
    // A site built with more pages than the standard keeps them; the add-on lifts the cap.
    maxPages: extraPage ? MAX_PAGES : Math.max(BASE_PAGES, Math.min(row.data.pages?.length ?? 0, MAX_PAGES)),
  };
}

export type FulfilResult = "paid" | "already-paid" | "pending" | "cancelled" | "not-found" | "mismatch";

/**
 * Settle one feature order against Stripe. Safe to call any number of times and from
 * anywhere (the webhook, the return from checkout, a portal page load): the order moves
 * from "payment_pending" to "paid" exactly once, and only when Stripe says this exact
 * order was paid in full.
 */
export async function fulfilFeatureOrder(orderId: string): Promise<FulfilResult> {
  const admin = createAdminClient();
  const { data: row } = await admin.from("orders").select("id,state,created_at,data").eq("id", orderId).maybeSingle();
  const r = row as OrderRow | null;
  if (!r?.data?.feature) return "not-found";
  if (r.state === "paid") return "already-paid";
  if (r.state !== "payment_pending") return "cancelled";

  const order = r.data;
  const sessionId = order.feature!.sessionId;
  const ageMs = Date.now() - new Date(r.created_at).getTime();
  const cancel = async () => {
    await admin.from("orders").update({ state: "cancelled", data: { ...order, state: "cancelled" } })
      .eq("id", orderId).eq("state", "payment_pending");
    return "cancelled" as const;
  };
  // A checkout that was never opened, or a session Stripe has closed unpaid.
  if (!sessionId) return ageMs > 3_600_000 ? cancel() : "pending";
  if (!stripeEnabled()) return "pending";

  const checkout = await retrieveCheckout(sessionId);
  // The checkout is looked up by the id this server stored when it created it, and must name
  // this order. Its price was fixed by the server at creation and cannot be changed by the
  // payer, so "paid" means paid in full. (The charged figure is not compared with the US
  // dollar price: Stripe may present a local currency and add tax.)
  if (checkout.id !== sessionId || checkout.clientReferenceId !== orderId) return "mismatch";
  if (!checkout.paid) return checkout.status === "expired" || ageMs > 26 * 3_600_000 ? cancel() : "pending";

  const now = new Date().toISOString();
  const paid: Order = {
    ...order,
    state: "paid",
    paymentRef: checkout.ref,
    feature: { ...order.feature!, paidAt: now, charged: { amount: checkout.amountTotal, currency: checkout.currency } },
    timeline: [...order.timeline, { state: "paid", at: now, note: "Payment confirmed" }],
  };
  // The state filter makes this the single winner if two confirmations race.
  const { data: won } = await admin.from("orders").update({ state: "paid", data: paid })
    .eq("id", orderId).eq("state", "payment_pending").select("id");
  if (won?.length && order.feature!.key === "domain" && order.feature!.domainId) {
    // Paid: start getting the domain registered and connected. The first steps run right
    // away so the customer is not kept waiting; anything slower is finished by the timer.
    const { enqueueJob, updateDomain } = await import("@/lib/domains/store");
    const { runDomainJobs } = await import("@/lib/domains/runtime");
    await updateDomain(order.feature!.domainId, { order_id: orderId });
    await enqueueJob(order.feature!.domainId, "register");
    await runDomainJobs({ domainId: order.feature!.domainId, maxJobs: 4 }).catch(() => {});
  }
  if (won?.length && order.feature!.key === "hosting") {
    // Bring the cached paid-through date (and the public pages) up to date straight away.
    const { data: site } = await admin.from("sites")
      .select("id,business_name,skin,status,order_id,created_at,data").eq("id", order.feature!.siteId).maybeSingle();
    if (site) await getSiteAccess(site as SiteRow).catch(() => {});
  }
  return won?.length ? "paid" : "already-paid";
}

/**
 * Settle every open feature checkout of this account. Run when the portal loads, so a
 * customer who paid and closed the tab still finds the feature unlocked. Returns the
 * names of features that were unlocked by this call.
 */
export async function settleOpenCheckouts(userId: string): Promise<string[]> {
  const admin = createAdminClient();
  const { data } = await admin.from("orders").select("id,data")
    .eq("user_id", userId).eq("state", "payment_pending").not("data->feature", "is", null).limit(20);
  const unlocked: string[] = [];
  for (const row of (data ?? []) as { id: string; data: Order }[]) {
    try {
      if ((await fulfilFeatureOrder(row.id)) === "paid") {
        unlocked.push(featureByKey(row.data.feature!.key)?.name ?? "Your purchase");
      }
    } catch { /* Stripe unreachable: it is settled on the next load or by the webhook */ }
  }
  return unlocked;
}
