import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind classes safely (shadcn standard helper). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a USD amount for display. */
export function formatUSD(amount: number, opts?: { cents?: boolean }) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    // Whole-dollar prices stay short ($50); a price with cents always shows them ($29.99).
    minimumFractionDigits: opts?.cents || !Number.isInteger(amount) ? 2 : 0,
    maximumFractionDigits: opts?.cents || !Number.isInteger(amount) ? 2 : 0,
  }).format(amount);
}
