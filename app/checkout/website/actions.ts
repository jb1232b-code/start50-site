"use server";

import { stripeEnabled, createCheckoutSession, retrieveSession, type CheckoutLine } from "@/lib/payments/stripe";
import { buildOrder, saveOrder } from "@/lib/db/records";
import { ADDONS } from "@/lib/content/website-addons";
import type { CartItem } from "@/lib/checkout/types";
import type { GeneratedSite } from "@/lib/generator/site-schema";

const BASE_PRICE = 50;

export type RecordResult =
  | { ok: true; orderId: string; publicSlug: string | null }
  | { ok: false; error: string };

/** Build the website order from the chosen plan + add-ons, persist it to Supabase. */
export async function recordPurchase(input: {
  site: GeneratedSite;
  selected: string[];
  email: string;
  name?: string;
  skin?: string | null;
  paymentRef: string;
  sandbox: boolean;
}): Promise<RecordResult> {
  try {
    const ids = new Set(input.selected);
    const addons = ADDONS.filter((a) => ids.has(a.id));
    const item: CartItem = {
      key: `ln_${Date.now().toString(36)}`,
      productId: "instant-launch",
      productSlug: "instant-launch",
      categorySlug: "launch",
      productName: `Website — ${input.site.businessName}`,
      icon: "rocket",
      packageId: "instant-launch",
      packageName: "Instant Launch",
      price: BASE_PRICE,
      cadence: "one-time",
      deliveryEstimate: "~30 minutes after your inputs + payment",
      addOns: addons.map((a) => ({ name: a.name, price: a.price, cadence: "one-time" as const })),
    };
    const order = buildOrder([item], { name: input.name?.trim() || "Guest", email: input.email.trim() }, {
      paymentRef: input.paymentRef,
      sandbox: input.sandbox,
      live: true, // the site already exists and is published by saveOrder below
    });
    const publicSlug = await saveOrder(order, input.site, input.skin ?? null);
    return { ok: true, orderId: order.id, publicSlug };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not record the order." };
  }
}

export async function isStripeOn(): Promise<boolean> {
  return stripeEnabled();
}

export type StartResult =
  | { ok: true; url: string }
  | { ok: false; error: string };

export async function startStripeCheckout(input: {
  lines: CheckoutLine[];
  email: string;
  origin: string;
}): Promise<StartResult> {
  if (!stripeEnabled()) return { ok: false, error: "Stripe is not configured." };
  try {
    const { url } = await createCheckoutSession({
      lines: input.lines,
      email: input.email,
      successUrl: `${input.origin}/checkout/website?paid={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${input.origin}/checkout/website?canceled=1`,
    });
    return { ok: true, url };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not start checkout." };
  }
}

export type ConfirmResult =
  | { ok: true; paid: boolean; email: string | null; ref: string }
  | { ok: false; error: string };

export async function confirmStripeCheckout(sessionId: string): Promise<ConfirmResult> {
  if (!stripeEnabled()) return { ok: false, error: "Stripe is not configured." };
  try {
    const r = await retrieveSession(sessionId);
    return { ok: true, ...r };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not verify payment." };
  }
}
