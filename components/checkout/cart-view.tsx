"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, ShoppingCart, ArrowRight, ArrowLeft } from "lucide-react";
import { Icon } from "@/components/icon";
import { formatUSD } from "@/lib/utils";
import { OrderSummary } from "./order-summary";
import { useCart, removeFromCart, clearCart } from "@/lib/checkout/store";
import type { Cadence } from "@/lib/checkout/types";

function suffix(c: Cadence) {
  return c === "monthly" ? "/mo" : c === "yearly" ? "/yr" : "";
}

export function CartView() {
  const items = useCart();
  const router = useRouter();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-white p-10 text-center">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
          <ShoppingCart className="size-7" />
        </span>
        <h2 className="mt-4 text-xl text-navy">Your cart is empty</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Browse our services or build your $50 website to get started.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/start"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-navy transition-all hover:brightness-105"
          >
            Start for $50 <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/marketplace"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border bg-white px-6 text-sm font-semibold text-navy transition-colors hover:bg-secondary"
          >
            Browse services
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="lg:col-span-3 space-y-4">
        {items.map((item) => (
          <div key={item.key} className="flex gap-4 rounded-2xl border border-border bg-white p-5">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-gradient-soft text-white">
              <Icon name={item.icon} className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base text-navy">{item.productName}</h3>
                  <p className="text-sm text-muted-foreground">{item.packageName}</p>
                </div>
                <span className="shrink-0 font-display text-lg font-extrabold text-navy">
                  {formatUSD(item.price)}
                  <span className="text-xs font-medium text-muted-foreground">{suffix(item.cadence)}</span>
                </span>
              </div>
              {item.addOns.filter((a) => a.price).length > 0 && (
                <ul className="mt-2 space-y-1">
                  {item.addOns
                    .filter((a) => a.price)
                    .map((a) => (
                      <li key={a.name} className="flex justify-between text-xs text-muted-foreground">
                        <span>+ {a.name}</span>
                        <span className="font-medium text-navy">
                          {formatUSD(a.price!)}
                          {a.cadence ? suffix(a.cadence) : ""}
                        </span>
                      </li>
                    ))}
                </ul>
              )}
              <button
                type="button"
                onClick={() => removeFromCart(item.key)}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-magenta"
              >
                <Trash2 className="size-3.5" /> Remove
              </button>
            </div>
          </div>
        ))}

        <div className="flex items-center justify-between pt-1">
          <Link href="/marketplace" className="inline-flex items-center gap-2 text-sm font-semibold text-navy hover:text-violet">
            <ArrowLeft className="size-4" /> Keep browsing
          </Link>
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-muted-foreground hover:text-magenta"
          >
            Clear cart
          </button>
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="lg:sticky lg:top-24">
          <OrderSummary items={items} showClockNote>
            <button
              type="button"
              onClick={() => router.push("/checkout")}
              className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-8 text-base font-semibold text-navy shadow-sm transition-all hover:brightness-105"
            >
              Checkout <ArrowRight className="size-5" />
            </button>
            <p className="mt-2 text-center text-xs text-muted-foreground">Guest checkout · no account required</p>
          </OrderSummary>
        </div>
      </div>
    </div>
  );
}
