"use client";

import Link from "next/link";
import { ArrowRight, PackageOpen } from "lucide-react";
import { formatUSD } from "@/lib/utils";
import { useOrders } from "@/lib/checkout/store";

const LABEL: Record<string, string> = {
  payment_pending: "Payment", paid: "Paid", queued: "In queue", building: "Building",
  review: "Your review", approved: "Approved", publishing: "Publishing", live: "Live",
  failed: "Failed", cancelled: "Cancelled", refunded: "Refunded", action_required: "Action required",
};

export function OrdersList() {
  const orders = useOrders();

  if (orders.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-white p-10 text-center">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
          <PackageOpen className="size-7" />
        </span>
        <h2 className="mt-4 text-xl text-navy">No orders yet</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Your orders show up here (saved on this device). Build your $50 website to get started.
        </p>
        <Link
          href="/start"
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-navy transition-all hover:brightness-105"
        >
          Start for $50 <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {orders.map((o) => (
        <Link
          key={o.id}
          href={`/orders/${o.id}`}
          className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-md hover:shadow-navy/5"
        >
          <div className="min-w-0">
            <p className="font-mono text-sm font-semibold text-navy">{o.id}</p>
            <p className="truncate text-sm text-muted-foreground">
              {o.items.map((i) => i.productName).join(", ")}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {new Date(o.createdAt).toLocaleDateString(undefined, { dateStyle: "medium" })}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <span className="inline-block rounded-full bg-violet/10 px-3 py-1 text-xs font-semibold text-violet">
              {LABEL[o.state] ?? o.state}
            </span>
            <p className="mt-1.5 font-semibold text-navy">{formatUSD(o.dueToday)}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
