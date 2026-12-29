"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createCheckoutSession, stripeEnabled } from "@/lib/payments/stripe";
import { getOwnedSite, newOrderId } from "@/lib/db/records";
import { SITE_ORIGIN } from "@/lib/site-origin";
import type { CartItem, Order } from "@/lib/checkout/types";
import { getSiteAccess } from "./entitlements";
import { MAX_PAGES, featureByKey } from "./features";

export type FeatureCheckoutResult = { ok: true; url: string } | { ok: false; error: string };

/**
 * Start the payment for one portal feature on one of the signed-in owner's sites.
 * The price comes from the catalogue on the server, never from the browser. The order is
 * written first as "payment_pending"; it unlocks only when Stripe confirms the payment.
 */
export async function startFeatureCheckout(featureKey: string, siteId: string): Promise<FeatureCheckoutResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in again." };
  if (!stripeEnabled()) return { ok: false, error: "Payments are not available right now. Please try again later." };

  const feature = featureByKey(featureKey);
  if (!feature || feature.availability !== "buyable" || feature.price == null) {
    return { ok: false, error: "This feature cannot be bought yet." };
  }
  const row = await getOwnedSite(siteId, user.id);
  if (!row || row.status !== "live") return { ok: false, error: "Website not found." };

  const access = await getSiteAccess(row);
  if (featureKey === "hosting" && access.hosting.state === "active") {
    return { ok: false, error: "Your hosting is paid. You can renew it from 60 days before the renewal date." };
  }
  if (featureKey === "extra-page" && (access.extraPage || access.maxPages >= MAX_PAGES)) {
    return { ok: false, error: "This website already has the additional page." };
  }
  if (featureKey === "premium-photos" && access.premiumRuns.left > 0) {
    return { ok: false, error: "You already have a premium photo upgrade ready to use in the editor." };
  }

  const now = new Date().toISOString();
  const siteName = row.business_name ?? "your website";
  const item: CartItem = {
    key: `ln_${Date.now().toString(36)}`,
    productId: `feature-${feature.key}`,
    productSlug: feature.key,
    categorySlug: "portal",
    productName: `${feature.name} — ${siteName}`,
    icon: "plus",
    packageId: feature.key,
    packageName: feature.name,
    price: feature.price,
    cadence: "one-time", // charged once now; a yearly item is paid again by the customer, never auto-charged
    deliveryEstimate: "Unlocks as soon as payment clears",
    addOns: [],
  };
  const order: Order = {
    id: newOrderId(),
    createdAt: now,
    customer: { name: user.email ?? "Customer", email: user.email ?? "" },
    items: [item],
    dueToday: feature.price,
    tax: 0,
    recurring: [],
    currency: "USD",
    state: "payment_pending",
    timeline: [{ state: "payment_pending", at: now, note: "Checkout started" }],
    paymentRef: "",
    sandbox: false,
    feature: { key: feature.key, siteId, amount: feature.price },
  };

  const admin = createAdminClient();
  const { error } = await admin.from("orders").insert({
    id: order.id, user_id: user.id, email: user.email ?? null, state: order.state, sandbox: false, data: order,
  });
  if (error) return { ok: false, error: "Could not start checkout. Please try again." };

  // In production the return address is fixed; in local development it follows the dev server.
  const origin = process.env.NODE_ENV === "production" ? SITE_ORIGIN : ((await headers()).get("origin") ?? SITE_ORIGIN);
  try {
    const session = await createCheckoutSession({
      lines: [{ name: item.productName, amount: feature.price }],
      email: user.email ?? "",
      clientReferenceId: order.id,
      metadata: { kind: "feature", feature: feature.key, site_id: siteId, order_id: order.id },
      successUrl: `${origin}/portal?paid=${order.id}`,
      cancelUrl: `${origin}/portal?tab=features`,
    });
    order.feature = { ...order.feature!, sessionId: session.id };
    await admin.from("orders").update({ data: order }).eq("id", order.id).eq("state", "payment_pending");
    return { ok: true, url: session.url };
  } catch {
    await admin.from("orders").update({ state: "cancelled", data: { ...order, state: "cancelled" } }).eq("id", order.id);
    return { ok: false, error: "Could not start checkout. Please try again." };
  }
}
