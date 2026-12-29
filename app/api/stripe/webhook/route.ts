import { NextResponse } from "next/server";
import { readCheckoutEvent, webhookEnabled } from "@/lib/payments/stripe";
import { fulfilFeatureOrder } from "@/lib/portal/entitlements";
import { sendAlert } from "@/lib/ops/alert";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Stripe calls this the moment a checkout is paid (or expires), so a feature unlocks even
 * if the customer closes the tab before returning. Only calls signed with our webhook
 * secret are accepted. The event is treated as a prompt, not as proof: the order is still
 * re-checked with Stripe inside fulfilFeatureOrder before anything unlocks.
 */
export async function POST(request: Request) {
  if (!webhookEnabled()) return new NextResponse(null, { status: 404 });
  const signature = request.headers.get("stripe-signature");
  if (!signature) return new NextResponse(null, { status: 400 });

  let event: ReturnType<typeof readCheckoutEvent>;
  try {
    event = readCheckoutEvent(await request.text(), signature);
  } catch {
    return new NextResponse(null, { status: 400 }); // bad signature
  }
  const orderId = event?.checkout.clientReferenceId;
  if (!event || !orderId) return NextResponse.json({ received: true }); // not a portal feature checkout

  try {
    const result = await fulfilFeatureOrder(orderId);
    return NextResponse.json({ received: true, result });
  } catch (e) {
    await sendAlert("stripe-webhook", "Website alert: a payment could not be recorded", `Order ${orderId}: ${e instanceof Error ? e.message : "error"}`);
    return new NextResponse(null, { status: 500 }); // Stripe retries later
  }
}
