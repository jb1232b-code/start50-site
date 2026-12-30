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
  metadata?: Record<string, string>;
}): Promise<{ url: string; id: string }> {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: opts.email || undefined,
    client_reference_id: opts.clientReferenceId,
    metadata: opts.metadata,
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

/** Everything the server needs to decide whether a checkout really paid for an order. */
export interface CheckoutState {
  id: string;
  paid: boolean;
  /** "open" (still payable), "complete" or "expired". */
  status: string | null;
  amountTotal: number | null; // minor units (cents)
  currency: string | null;
  clientReferenceId: string | null;
  ref: string;
}

function toCheckoutState(s: Stripe.Checkout.Session): CheckoutState {
  return {
    id: s.id,
    paid: s.payment_status === "paid",
    status: s.status,
    amountTotal: s.amount_total,
    currency: s.currency,
    clientReferenceId: s.client_reference_id,
    ref: (typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id) ?? s.id,
  };
}

export async function retrieveCheckout(id: string): Promise<CheckoutState> {
  return toCheckoutState(await getStripe().checkout.sessions.retrieve(id));
}

export function webhookEnabled(): boolean {
  return stripeEnabled() && !!process.env.STRIPE_WEBHOOK_SECRET;
}

/**
 * Verify a Stripe webhook call (signature over the raw body) and return the checkout it is
 * about, or null for event types we do not act on. Throws when the signature is wrong.
 */
export function readCheckoutEvent(rawBody: string, signature: string): { type: string; checkout: CheckoutState } | null {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET is not set");
  const event = getStripe().webhooks.constructEvent(rawBody, signature, secret);
  if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.expired"
    && event.type !== "checkout.session.async_payment_succeeded") return null;
  return { type: event.type, checkout: toCheckoutState(event.data.object as Stripe.Checkout.Session) };
}

/** Cheap proof that the Stripe key works. Returns "test" or "live". */
export async function pingStripe(): Promise<"test" | "live"> {
  const balance = await getStripe().balance.retrieve();
  return balance.livemode ? "live" : "test";
}

/**
 * Give a payment back in full. `key` makes a repeat call harmless: Stripe returns the same
 * refund instead of refunding twice. Returns the refund's reference.
 */
export async function refundPayment(paymentIntentId: string, key: string): Promise<string> {
  const refund = await getStripe().refunds.create({ payment_intent: paymentIntentId }, { idempotencyKey: key });
  return refund.id;
}
