import type { DomainQuote } from "./types";

/* =========================================================================
   What the customer pays for a domain, and which names Start50 sells.
   CLIENT-SAFE: pure functions, no secrets.

   Every name is shown with TWO prices: the first year and each year after.
   Registries price many endings with a cheap first year and a much higher
   renewal, so the renewal price is always shown before the customer pays,
   never discovered a year later. Each is the registrar's cost plus a margin
   that covers the card fee and the work of managing the domain.
   ========================================================================= */

/**
 * Endings sold today, in the order they are offered. All are open to anyone, registered for
 * one year at a time, and need no documents. Not here yet, and why:
 *   .sg / .com.sg  not sold by the current registrar; need a Singapore-accredited one and Singpass confirmation
 *   .ai            sold only in two-year blocks
 */
export const SUPPORTED_TLDS = ["com", "net", "org", "co", "app", "asia", "xyz", "io"] as const;

/** Added to the registrar's cost: 10% for payment fees, plus US$3 for Start50. */
const FEE_ALLOWANCE = 0.1;
const MARGIN_USD = 3;

/** A registrar cost turned into a customer price, rounded up to end in .99. */
function withMargin(cost: number): number {
  const raw = cost * (1 + FEE_ALLOWANCE) + MARGIN_USD;
  return Math.ceil(raw + 0.01) - 0.01;
}

export interface RetailPrices {
  /** Charged today, for the first year. */
  firstYear: number;
  /** Charged for each later year. Shown before purchase. */
  renewal: number;
}

/** What the customer pays for a name. Null if it cannot be sold (taken, or specially priced). */
export function retailPrices(q: Pick<DomainQuote, "available" | "premium" | "registerCost" | "renewCost">): RetailPrices | null {
  if (!q.available || q.premium || q.registerCost == null || q.renewCost == null) return null;
  return { firstYear: withMargin(q.registerCost), renewal: withMargin(q.renewCost) };
}

export type NameCheck = { ok: true; name: string; label: string; tld: string } | { ok: false; error: string };

/**
 * Clean up what a customer typed ("  Olive Table.COM ", "https://www.olivetable.com/") into a
 * registrable name, or say plainly why it cannot be used. No ending given means .com.
 */
export function parseDomainName(input: string): NameCheck {
  let s = input.trim().toLowerCase().replace(/^[a-z]+:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "");
  if (!s) return { ok: false, error: "Type the name you would like." };
  if (/[^\x00-\x7f]/.test(s)) return { ok: false, error: "Use only the letters a to z, numbers and hyphens." };
  if (!s.includes(".")) s = `${s.replace(/\s+/g, "")}.${SUPPORTED_TLDS[0]}`;
  s = s.replace(/\s+/g, "");
  const parts = s.split(".");
  if (parts.length !== 2) return { ok: false, error: "Use a simple name such as yourbusiness.com." };
  const [label, tld] = parts;
  if (!(SUPPORTED_TLDS as readonly string[]).includes(tld)) {
    return { ok: false, error: `We don't sell .${tld} names yet. Available endings: ${SUPPORTED_TLDS.map((t) => `.${t}`).join(", ")}.` };
  }
  if (label.length < 3) return { ok: false, error: "The name needs at least 3 characters." };
  if (label.length > 63) return { ok: false, error: "The name is too long (63 characters at most)." };
  if (!/^[a-z0-9-]+$/.test(label)) return { ok: false, error: "Use only the letters a to z, numbers and hyphens." };
  if (label.startsWith("-") || label.endsWith("-")) return { ok: false, error: "The name cannot start or end with a hyphen." };
  if (label.slice(2, 4) === "--") return { ok: false, error: "That form of name is reserved. Try another." };
  return { ok: true, name: `${label}.${tld}`, label, tld };
}

/** Candidate names built from the business name, most natural first. */
export function suggestLabels(businessName: string, hint?: string): string[] {
  const base = businessName.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "");
  if (base.length < 3) return [];
  const extra = (hint ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  const out = [base, `${base}co`, `get${base}`, `${base}hq`, `the${base}`, `${base}online`, `${base}shop`];
  if (extra && extra.length <= 12) out.splice(1, 0, `${base}${extra}`);
  return [...new Set(out)].filter((l) => l.length <= 63);
}

/** Exact names to price for what a customer typed: the same name on every ending we sell. */
export function namesAcrossTlds(label: string): string[] {
  return SUPPORTED_TLDS.map((t) => `${label}.${t}`);
}
