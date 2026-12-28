import "server-only";
import Stripe from "stripe";

/**
 * Stripe (TEST mode) — hosted Checkout only. The server creates a Checkout
 * Session with the secret key; the browser is redirected to Stripe's own
 * hosted page, so card details never touch Start50. No publishable key needed.
 * If STRIPE_SECRET_KEY is absent, the app falls back to the sandbox flow.
 */
let _stripe: Stripe | null = null;

export function stripeEnabled(): boolean {
  return !!process.env.STRIPE_SECRET_KEY;
}

function getStripe(): Stripe {
  if (!_stripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
    _stripe = new Stripe(key);
  }
  return _stripe;
}

export interface CheckoutLine {
  name: string;
  amount: number; // USD dollars (whole or 2dp)
}

export async function createCheckoutSession(opts: {
  lines: CheckoutLine[];
  email: string;
  successUrl: string;
  cancelUrl: string;
  clientReferenceId?: string;
}): Promise<{ url: string; id: string }> {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: opts.email || undefined,
    client_reference_id: opts.clientReferenceId,
    line_items: opts.lines.map((l) => ({
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: Math.round(l.amount * 100),
        product_data: {
          name: l.name,
          // Required when the account has Managed Payments enabled. "General - Services".
          tax_code: "txcd_10000000",
        },
      },
    })),
    success_url: opts.successUrl,
    cancel_url: opts.cancelUrl,
  });
  if (!session.url) throw new Error("Stripe did not return a checkout URL");
  return { url: session.url, id: session.id };
}

export async function retrieveSession(
  id: string,
): Promise<{ paid: boolean; email: string | null; ref: string }> {
  const stripe = getStripe();
  const s = await stripe.checkout.sessions.retrieve(id);
  return {
    paid: s.payment_status === "paid",
    email: s.customer_details?.email ?? s.customer_email ?? null,
    ref: (typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id) ?? s.id,
  };
}

/**
 * Create + confirm a TEST-mode PaymentIntent with Stripe's test Visa (`pm_card_visa`):
 * a real test charge (shows in the Stripe test dashboard), no hosted page, no real money.
 * Used ONLY by the guarded /api/test-build endpoint for load / end-to-end testing — it
 * exercises a genuine Stripe charge at scale without driving 50 browser checkouts.
 */
export async function chargeTest(amountUsd: number, email: string): Promise<string> {
  const stripe = getStripe();
  const pi = await stripe.paymentIntents.create({
    amount: Math.round(amountUsd * 100),
    currency: "usd",
    confirm: true,
    payment_method: "pm_card_visa",
    receipt_email: email || undefined,
    automatic_payment_methods: { enabled: true, allow_redirects: "never" },
  });
  return pi.id;
}
