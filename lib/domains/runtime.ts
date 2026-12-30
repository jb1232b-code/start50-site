import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { refundPayment } from "@/lib/payments/stripe";
import { vercelHosting } from "@/lib/hosting/vercel";
import type { Order } from "@/lib/checkout/types";
import { activeProviders } from "./provider";
import { runDueJobs, type ProvisionDeps } from "./provision";
import { audit, type DomainRow } from "./store";

/** True while the registrar is in its test system: names are practice registrations, not real domains. */
export function registrarSandbox(): boolean {
  return process.env.NAMECOM_ENV !== "live";
}

/** Give the customer's money back for a domain that could not be delivered, and mark the order. */
async function refundCustomer(d: DomainRow): Promise<string> {
  if (!d.order_id) return "no-order";
  const admin = createAdminClient();
  const { data } = await admin.from("orders").select("state,data").eq("id", d.order_id).maybeSingle();
  const order = data?.data as Order | undefined;
  if (!order) return "no-order";
  if (data!.state === "refunded") return "already-refunded";
  if (!order.paymentRef) return "no-payment";
  const ref = await refundPayment(order.paymentRef, `refund:${d.order_id}`);
  const now = new Date().toISOString();
  await admin.from("orders").update({
    state: "refunded",
    data: { ...order, state: "refunded", timeline: [...order.timeline, { state: "refunded", at: now, note: `Refunded: ${d.name} could not be registered` }] },
  }).eq("id", d.order_id);
  await audit("system", "order.refunded", `order:${d.order_id}`, { domain: d.name, refund: ref });
  return ref;
}

/** Everything the step engine needs in production. */
export function provisionDeps(): ProvisionDeps {
  return { registrars: activeProviders(), hosting: vercelHosting, refundPayment: refundCustomer, sandbox: registrarSandbox() };
}

/** Run whatever is due, for one domain (right after payment) or for all (the timer). */
export function runDomainJobs(opts: { domainId?: string; maxJobs?: number } = {}): Promise<number> {
  return runDueJobs(provisionDeps(), opts);
}
