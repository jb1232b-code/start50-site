"use client";

import { useState } from "react";
import { Lock, Loader2, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatUSD } from "@/lib/utils";
import { summarize } from "@/lib/checkout/summary";
import { placeOrder } from "@/lib/checkout/store";
import { getAttribution, trackEvent, trackAdsConversion } from "@/lib/analytics/events";
import type { CartItem, Customer, Order } from "@/lib/checkout/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Guest contact + sandbox payment. No account required. */
export function GuestPayPanel({ items, onPlaced }: { items: CartItem[]; onPlaced: (o: Order) => void }) {
  const [c, setC] = useState<Customer>({ name: "", email: "", company: "", phone: "" });
  const [touched, setTouched] = useState(false);
  const [paying, setPaying] = useState(false);
  const s = summarize(items);

  const nameOk = c.name.trim().length > 1;
  const emailOk = EMAIL_RE.test(c.email);
  const valid = nameOk && emailOk && items.length > 0;

  const pay = async () => {
    setTouched(true);
    if (!valid || paying) return;
    setPaying(true);
    try {
      trackEvent("begin_checkout", { value: s.dueToday, currency: "USD", items: items.length });
      const attribution = getAttribution();
      const order = await placeOrder(items, {
        name: c.name.trim(),
        email: c.email.trim(),
        company: c.company?.trim() || undefined,
        phone: c.phone?.trim() || undefined,
      }, attribution);
      trackEvent("purchase", { transaction_id: order.id, value: s.dueToday, currency: "USD" });
      trackAdsConversion(s.dueToday, "USD");
      onPlaced(order);
    } finally {
      setPaying(false);
    }
  };

  const field = (
    id: keyof Customer,
    label: string,
    opts: { type?: string; required?: boolean; placeholder?: string } = {},
  ) => {
    const invalid =
      touched &&
      opts.required &&
      (id === "email" ? !emailOk : !((c[id] ?? "").trim().length > 1));
    return (
      <div>
        <label htmlFor={id} className="block text-sm font-semibold text-navy">
          {label}
          {opts.required && <span className="ml-1 text-magenta">*</span>}
        </label>
        <input
          id={id}
          type={opts.type ?? "text"}
          value={c[id] ?? ""}
          placeholder={opts.placeholder}
          onChange={(e) => setC({ ...c, [id]: e.target.value })}
          className={cn(
            "mt-1.5 h-11 w-full rounded-xl border bg-white px-3.5 text-[15px] text-navy outline-none transition-colors placeholder:text-muted-foreground focus:ring-2 focus:ring-violet/40",
            invalid ? "border-magenta" : "border-border",
          )}
        />
        {invalid && (
          <p className="mt-1 text-xs font-medium text-magenta">
            {id === "email" ? "Enter a valid email." : "This field is required."}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-border bg-white p-6">
        <h3 className="font-semibold text-navy">Your details</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          No account needed — we’ll email your order updates. You can create one later.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("name", "Full name", { required: true, placeholder: "Your name" })}
          {field("email", "Email", { required: true, type: "email", placeholder: "you@example.com" })}
          {field("company", "Business (optional)", { placeholder: "Company / project" })}
          {field("phone", "Phone (optional)", { type: "tel", placeholder: "For urgent updates" })}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-white p-6">
        <h3 className="flex items-center gap-2 font-semibold text-navy">
          <Lock className="size-4 text-violet" /> Payment
        </h3>
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-dashed border-border bg-softwhite p-4">
          <ShieldCheck className="size-6 shrink-0 text-violet" />
          <div className="text-sm">
            <p className="font-medium text-navy">Sandbox checkout — no card required</p>
            <p className="text-muted-foreground">
              In production this is a secure, PCI-compliant card form. Here, nothing is charged.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={pay}
          disabled={paying}
          className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-8 text-base font-semibold text-navy shadow-sm transition-all hover:brightness-105 disabled:opacity-60"
        >
          {paying ? (
            <>
              <Loader2 className="size-5 animate-spin" /> Processing…
            </>
          ) : (
            <>Pay {formatUSD(s.dueToday)} in sandbox</>
          )}
        </button>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          By continuing you agree to our Terms &amp; Refund Policy. Clear scope before any work begins.
        </p>
      </div>
    </div>
  );
}
