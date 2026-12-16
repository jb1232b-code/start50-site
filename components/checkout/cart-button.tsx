"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCartCount } from "@/lib/checkout/store";

/** Header cart link with a live item-count badge (0 until hydrated). */
export function CartButton() {
  const count = useCartCount();
  return (
    <Link
      href="/cart"
      aria-label={`Cart${count ? `, ${count} item${count === 1 ? "" : "s"}` : ""}`}
      className="relative inline-flex size-10 items-center justify-center rounded-xl text-navy/80 transition-colors hover:text-navy"
    >
      <ShoppingCart className="size-5" />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-magenta px-1 text-[10px] font-bold leading-[18px] text-white">
          {count}
        </span>
      )}
    </Link>
  );
}
