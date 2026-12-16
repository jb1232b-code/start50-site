/* =========================================================================
   Pure pricing helpers. No state, no side effects — safe to use anywhere.
   Honest money rules: one-time and recurring shown separately; the first
   recurring period is included in "due today"; tax is explicit (0 in sandbox).
   ========================================================================= */

import type { CartItem, Cadence } from "./types";

export type RecurringLine = { name: string; price: number; cadence: Cadence };

export type Summary = {
  oneTime: number;
  recurring: RecurringLine[];
  recurringMonthly: number;
  recurringYearly: number;
  /** One-time charges + the first period of every recurring charge. */
  dueToday: number;
  /** Explicit tax line — 0 in the Phase-1 sandbox. */
  tax: number;
  total: number;
};

/** Sandbox tax rate. Real tax is computed from billing country at checkout. */
export const SANDBOX_TAX_RATE = 0;

export function summarize(items: CartItem[]): Summary {
  let oneTime = 0;
  const recurring: RecurringLine[] = [];

  for (const item of items) {
    if (item.cadence === "one-time") {
      oneTime += item.price;
    } else {
      recurring.push({ name: `${item.productName} — ${item.packageName}`, price: item.price, cadence: item.cadence });
    }
    for (const a of item.addOns) {
      const price = a.price ?? 0;
      if (!price) continue;
      if ((a.cadence ?? "one-time") === "one-time") {
        oneTime += price;
      } else {
        recurring.push({ name: a.name, price, cadence: a.cadence as Cadence });
      }
    }
  }

  const recurringMonthly = recurring.filter((r) => r.cadence === "monthly").reduce((s, r) => s + r.price, 0);
  const recurringYearly = recurring.filter((r) => r.cadence === "yearly").reduce((s, r) => s + r.price, 0);
  const recurringFirstPeriod = recurring.reduce((s, r) => s + r.price, 0);

  const net = oneTime + recurringFirstPeriod;
  const tax = Math.round(net * SANDBOX_TAX_RATE * 100) / 100;
  const dueToday = net + tax;

  return { oneTime, recurring, recurringMonthly, recurringYearly, dueToday, tax, total: dueToday };
}

/** Longest / headline delivery estimate across the cart (for ETA display). */
export function headlineEta(items: CartItem[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0].deliveryEstimate;
  return "Varies by service — see each line";
}
