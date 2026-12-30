"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createCheckoutSession, stripeEnabled } from "@/lib/payments/stripe";
import { getOwnedSite, newOrderId } from "@/lib/db/records";
import { SITE_ORIGIN } from "@/lib/site-origin";
import { takeUsage } from "@/lib/ops/limits";
import type { CartItem, Order } from "@/lib/checkout/types";
import { bestOffers, providerById, registrarConfigured } from "./provider";
import { namesAcrossTlds, parseDomainName, retailPrices, suggestLabels, SUPPORTED_TLDS } from "./pricing";
import { audit, getDomain, getDomainByName, insertDomain, updateDomain } from "./store";
import type { RegistrantContact } from "./types";

/* Server actions behind the dashboard's domain screens. Every one checks that the signed-in
   customer owns the website, and none ever sends the registrar's cost or name to the browser. */

export interface DomainOption {
  name: string;
  available: boolean;
  /** USD, charged today for the first year. */
  firstYear: number | null;
  /** USD, each later year. */
  renewal: number | null;
  note?: string;
}

export type SearchResult = { ok: true; exact: DomainOption | null; options: DomainOption[] } | { ok: false; error: string };

async function owner(siteId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const site = await getOwnedSite(siteId, user.id);
  return site && site.status === "live" ? { user, site } : null;
}

/** Find domains for a website: the exact name typed, the same name on other endings, and ideas. */
export async function searchDomains(siteId: string, query: string): Promise<SearchResult> {
  const who = await owner(siteId);
  if (!who) return { ok: false, error: "Please sign in again." };
  if (!registrarConfigured()) return { ok: false, error: "Domain search is not available right now. Please try again later." };
  const ticket = await takeUsage("domainsearch");
  if (!ticket.ok) return { ok: false, error: "You have made a lot of searches today. Please try again tomorrow." };

  const typed = query.trim() || who.site.business_name || "";
  const parsed = parseDomainName(typed);
  const hasEnding = /\.[a-z]{2,}$/i.test(typed.trim().replace(/\/.*$/, ""));
  if (!parsed.ok && hasEnding) return { ok: false, error: parsed.error };
  const label = parsed.ok ? parsed.label : suggestLabels(typed)[0];
  if (!label) return { ok: false, error: "Type the name you would like, for example yourbusiness.com." };

  const wanted = parsed.ok && hasEnding ? parsed.name : `${label}.${SUPPORTED_TLDS[0]}`;
  const names = [...new Set([wanted, ...namesAcrossTlds(label), ...suggestLabels(typed).slice(1, 5).map((l) => `${l}.${SUPPORTED_TLDS[0]}`)])].slice(0, 16);
  try {
    const offers = await bestOffers(names);
    const options: DomainOption[] = offers.map((o) => {
      const p = retailPrices(o);
      return { name: o.name, available: !!p, firstYear: p?.firstYear ?? null, renewal: p?.renewal ?? null, note: o.premium ? "Specially priced name, not sold here" : undefined };
    });
    const exact = options.find((o) => o.name === wanted) ?? null;
    const rest = options.filter((o) => o.name !== wanted && o.available).sort((a, b) => a.firstYear! - b.firstYear!);
    return { ok: true, exact, options: rest };
  } catch {
    return { ok: false, error: "The domain search did not answer. Please try again in a moment." };
  }
}

const registrantSchema = z.object({
  firstName: z.string().trim().min(1, "First name is needed.").max(60),
  lastName: z.string().trim().min(1, "Last name is needed.").max(60),
  companyName: z.string().trim().max(100).optional(),
  address1: z.string().trim().min(3, "Street address is needed.").max(120),
  address2: z.string().trim().max(120).optional(),
  city: z.string().trim().min(2, "City is needed.").max(80),
  state: z.string().trim().min(2, "State or region is needed.").max(80),
  zip: z.string().trim().min(3, "Postcode is needed.").max(16),
  country: z.string().trim().regex(/^[A-Z]{2}$/, "Choose a country."),
  email: z.string().trim().email("Enter a valid email address.").max(160),
  phone: z.string().trim().regex(/^\+[1-9]\d{6,14}$/, "Enter the phone number with country code, for example +6581234567."),
});

export type DomainCheckoutResult = { ok: true; url: string } | { ok: false; error: string };

/**
 * Start buying a domain for a website. The name is priced again here, on the server, so the
 * customer pays exactly what the registrars charge right now plus our margin. Nothing is
 * registered until the payment is confirmed.
 */
export async function startDomainCheckout(siteId: string, name: string, registrant: RegistrantContact): Promise<DomainCheckoutResult> {
  const who = await owner(siteId);
  if (!who) return { ok: false, error: "Please sign in again." };
  if (!stripeEnabled() || !registrarConfigured()) return { ok: false, error: "Domains cannot be bought right now. Please try again later." };
  const parsed = parseDomainName(name);
  if (!parsed.ok) return { ok: false, error: parsed.error };
  const contact = registrantSchema.safeParse(registrant);
  if (!contact.success) return { ok: false, error: contact.error.issues[0]?.message ?? "Please check the owner details." };

  const [offer] = await bestOffers([parsed.name]).catch(() => []);
  const prices = offer ? retailPrices(offer) : null;
  if (!offer || !prices) return { ok: false, error: "Sorry, that name has just been taken. Please choose another." };

  // One domain row per name. A name left over from an abandoned or failed attempt by this
  // same customer is reused; anyone else's is refused.
  const existing = await getDomainByName(parsed.name);
  if (existing && !(existing.user_id === who.user.id && ["pending", "failed"].includes(existing.status))) {
    return { ok: false, error: "That domain is already being set up." };
  }
  const fields = {
    site_id: siteId, user_id: who.user.id, source: "registered" as const, provider: offer.provider, status: "pending" as const,
    registrant: contact.data as RegistrantContact, provider_ref: { quotedCost: offer.registerCost! },
    price_cents: Math.round(prices.firstYear * 100), renewal_price_cents: Math.round(prices.renewal * 100),
  };
  let domainId: string;
  if (existing) { await updateDomain(existing.id, fields); domainId = existing.id; }
  else domainId = (await insertDomain({ name: parsed.name, ...fields })).id;

  const now = new Date().toISOString();
  const item: CartItem = {
    key: `ln_${Date.now().toString(36)}`, productId: "feature-domain", productSlug: "domain", categorySlug: "portal",
    productName: `Domain ${parsed.name} (first year)`, icon: "globe", packageId: "domain", packageName: "Domain name",
    price: prices.firstYear, cadence: "one-time", deliveryEstimate: "Usually connected within minutes of payment", addOns: [],
  };
  const order: Order = {
    id: newOrderId(), createdAt: now, customer: { name: `${contact.data.firstName} ${contact.data.lastName}`, email: who.user.email ?? contact.data.email },
    items: [item], dueToday: prices.firstYear, tax: 0, recurring: [], currency: "USD", state: "payment_pending",
    timeline: [{ state: "payment_pending", at: now, note: "Checkout started" }], paymentRef: "", sandbox: false,
    feature: { key: "domain", siteId, amount: prices.firstYear, domainId, domainName: parsed.name },
  };
  const admin = createAdminClient();
  const { error } = await admin.from("orders").insert({ id: order.id, user_id: who.user.id, email: who.user.email ?? null, state: order.state, sandbox: false, data: order });
  if (error) return { ok: false, error: "Could not start checkout. Please try again." };

  const origin = process.env.NODE_ENV === "production" ? SITE_ORIGIN : ((await headers()).get("origin") ?? SITE_ORIGIN);
  try {
    const session = await createCheckoutSession({
      lines: [{ name: item.productName, amount: prices.firstYear }],
      email: who.user.email ?? contact.data.email,
      clientReferenceId: order.id,
      metadata: { kind: "feature", feature: "domain", site_id: siteId, order_id: order.id },
      successUrl: `${origin}/portal?paid=${order.id}&tab=domains`,
      cancelUrl: `${origin}/portal?tab=domains`,
    });
    order.feature = { ...order.feature!, sessionId: session.id };
    await admin.from("orders").update({ data: order }).eq("id", order.id).eq("state", "payment_pending");
    await audit(`customer:${who.user.id}`, "domain.checkout_started", `domain:${parsed.name}`, { order: order.id });
    return { ok: true, url: session.url };
  } catch {
    await admin.from("orders").update({ state: "cancelled", data: { ...order, state: "cancelled" } }).eq("id", order.id);
    return { ok: false, error: "Could not start checkout. Please try again." };
  }
}

/** Send the owner-confirmation email again (registry rule: the owner must confirm within 15 days). */
export async function resendDomainConfirmation(domainId: string): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const d = user ? await getDomain(domainId) : null;
  if (!user || !d || d.user_id !== user.id) return { ok: false, error: "Domain not found." };
  if (!d.verification.verificationId) return { ok: false, error: "There is nothing to confirm for this domain right now." };
  try {
    await providerById(d.provider).resendVerification(d.verification.verificationId);
    await audit(`customer:${user.id}`, "domain.confirmation_resent", `domain:${d.name}`, {});
    return { ok: true };
  } catch {
    return { ok: false, error: "The email could not be sent just now. Please try again later." };
  }
}
