import Link from "next/link";
import {
  CheckCircle2,
  Circle,
  CreditCard,
  ListChecks,
  Hammer,
  Eye,
  ThumbsUp,
  Rocket,
  PartyPopper,
  Mail,
  FlaskConical,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { OrderSummary } from "./order-summary";
import type { OrderState } from "@/lib/catalog/types";
import type { Order } from "@/lib/checkout/types";

const HAPPY_PATH: OrderState[] = [
  "payment_pending",
  "paid",
  "queued",
  "building",
  "review",
  "approved",
  "publishing",
  "live",
];

const META: Record<string, { label: string; icon: typeof Circle }> = {
  payment_pending: { label: "Payment", icon: CreditCard },
  paid: { label: "Paid", icon: CheckCircle2 },
  queued: { label: "In queue", icon: ListChecks },
  building: { label: "Building", icon: Hammer },
  review: { label: "Your review", icon: Eye },
  approved: { label: "Approved", icon: ThumbsUp },
  publishing: { label: "Publishing", icon: Rocket },
  live: { label: "Live", icon: PartyPopper },
};

/** An instant website is built before payment and published the moment payment clears — there
 *  is no queue, review or approval stage to wait for. */
const INSTANT_PATH: OrderState[] = ["payment_pending", "paid", "building", "live"];

export function OrderTracker({ order, id, isNew, liveUrl }: { order: Order | null; id: string; isNew?: boolean; liveUrl?: string | null }) {
  if (!order) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-white p-10 text-center">
        <h2 className="text-xl text-navy">Order not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          We couldn’t find order <span className="font-mono">{id}</span>. Check the link, or{" "}
          <Link href="/portal" className="font-semibold text-violet hover:underline">
            go to your dashboard
          </Link>
          .
        </p>
      </div>
    );
  }

  // A published site is the source of truth: if it is live, the order is complete — whatever
  // state the order record was written with.
  const isLive = Boolean(liveUrl) || order.state === "live";
  const path = liveUrl ? INSTANT_PATH : HAPPY_PATH;
  const state: OrderState = isLive ? "live" : order.state;
  const currentIdx = isLive ? path.length : path.indexOf(state); // live → every step done
  const eventAt = (s: OrderState) =>
    order.timeline.find((t) => t.state === s)?.at ?? (isLive ? order.createdAt : undefined);
  const labelOf = (s: OrderState) => (s === "building" && isLive ? "Built" : META[s]?.label ?? s);

  return (
    <div className="mx-auto max-w-4xl">
      {isNew && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-5">
          <PartyPopper className="mt-0.5 size-6 shrink-0 text-emerald-600" />
          <div>
            <h2 className="text-lg font-semibold text-emerald-900">Order confirmed</h2>
            <p className="mt-1 text-sm text-emerald-800">
              Thanks, {order.customer.name.split(" ")[0]}! Your order{" "}
              <span className="font-mono font-semibold">{order.id}</span> is in. We’ve noted your details below.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Order</p>
          <h1 className="font-mono text-2xl text-navy">{order.id}</h1>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold",
            isLive ? "bg-emerald-100 text-emerald-800" : "bg-violet/10 text-violet",
          )}
        >
          {labelOf(state)}
        </span>
      </div>

      {order.sandbox ? (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          <FlaskConical className="size-4 shrink-0" />
          Sandbox order — a demonstration of order tracking. No work is performed and no card was charged.
        </div>
      ) : (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-900">
          <FlaskConical className="size-4 shrink-0" />
          Test payment received via Stripe (test mode) — no real money was charged while we finish setup.
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        {/* Timeline */}
        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-border bg-white p-6">
            <h3 className="font-semibold text-navy">Progress</h3>
            <ol className="mt-5 space-y-1">
              {path.map((s, i) => {
                const done = i < currentIdx;
                const active = i === currentIdx;
                const m = META[s];
                const IconC = m.icon;
                const at = eventAt(s);
                return (
                  <li key={s} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span
                        className={cn(
                          "inline-flex size-9 items-center justify-center rounded-full transition-colors",
                          done && "bg-violet text-white",
                          active && "bg-navy text-white ring-4 ring-navy/10",
                          !done && !active && "bg-secondary text-muted-foreground",
                        )}
                      >
                        <IconC className="size-4" />
                      </span>
                      {i < path.length - 1 && (
                        <span className={cn("my-1 w-px flex-1", done ? "bg-violet" : "bg-border")} aria-hidden />
                      )}
                    </div>
                    <div className={cn("pb-5", !done && !active && "opacity-60")}>
                      <p className={cn("text-sm font-semibold", active ? "text-navy" : "text-navy/90")}>{labelOf(s)}</p>
                      {at ? (
                        <p className="text-xs text-muted-foreground">
                          {new Date(at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground">Upcoming</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* What happens next */}
          <div className="mt-4 rounded-2xl border border-border bg-white p-6">
            <h3 className="flex items-center gap-2 font-semibold text-navy">
              <Mail className="size-4 text-violet" /> What happens next
            </h3>
            {liveUrl ? (
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>• Your website is live now — open it from the link above and share it.</li>
                <li>• Keep this page: it is your receipt and always shows your site’s address.</li>
                <li>
                  • Want changes, your own domain or extras?{" "}
                  <Link href="/portal" className="font-semibold text-violet hover:underline">Open your dashboard</Link>.
                </li>
              </ul>
            ) : (
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>• We confirm the scope and anything we need from you.</li>
                <li>• You’ll get updates by email at <span className="font-medium text-navy">{order.customer.email}</span>.</li>
                <li>• You review the draft and we publish once you’re happy.</li>
              </ul>
            )}
          </div>
        </div>

        {/* Summary + customer */}
        <div className="lg:col-span-2 space-y-4">
          <OrderSummary items={order.items} showEta={false} />
          <div className="rounded-2xl border border-border bg-white p-6 text-sm">
            <h3 className="font-semibold text-navy">Your details</h3>
            <dl className="mt-3 space-y-1.5 text-muted-foreground">
              <div className="flex justify-between gap-3"><dt>Name</dt><dd className="text-navy">{order.customer.name}</dd></div>
              <div className="flex justify-between gap-3"><dt>Email</dt><dd className="text-navy">{order.customer.email}</dd></div>
              {order.customer.company && <div className="flex justify-between gap-3"><dt>Business</dt><dd className="text-navy">{order.customer.company}</dd></div>}
            </dl>
            <p className="mt-4 rounded-lg bg-softwhite p-3 text-xs text-muted-foreground">
              Saved on this device (guest). Creating an account to manage orders anywhere arrives with Start50 Studio.
            </p>
          </div>
          <Link
            href="/orders"
            className="inline-flex h-11 w-full items-center justify-center rounded-full border border-border bg-white text-sm font-semibold text-navy transition-colors hover:bg-secondary"
          >
            See all my orders
          </Link>
        </div>
      </div>
    </div>
  );
}
