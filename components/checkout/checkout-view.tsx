"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { OrderSummary } from "./order-summary";
import { GuestPayPanel } from "./guest-pay-panel";
import { SandboxNotice } from "./sandbox-notice";
import { useCart, clearCart } from "@/lib/checkout/store";

export function CheckoutView() {
  const items = useCart();
  const router = useRouter();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-white p-10 text-center">
        <h2 className="text-xl text-navy">Nothing to check out</h2>
        <p className="mt-2 text-sm text-muted-foreground">Your cart is empty.</p>
        <Link
          href="/marketplace"
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-navy transition-all hover:brightness-105"
        >
          Browse services
        </Link>
      </div>
    );
  }

  const onPlaced = (orderId: string) => {
    clearCart();
    router.push(`/orders/${orderId}?new=1`);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="lg:col-span-3 space-y-5">
        <Link href="/cart" className="inline-flex items-center gap-2 text-sm font-semibold text-navy hover:text-violet">
          <ArrowLeft className="size-4" /> Back to cart
        </Link>
        <SandboxNotice />
        <GuestPayPanel items={items} onPlaced={(o) => onPlaced(o.id)} />
      </div>
      <div className="lg:col-span-2">
        <div className="lg:sticky lg:top-24">
          <OrderSummary items={items} showClockNote />
        </div>
      </div>
    </div>
  );
}
