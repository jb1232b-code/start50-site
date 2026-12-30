import type { DomainQuote } from "./types";

/* =========================================================================
   What the customer pays for a domain, and which names Start50 sells.
   CLIENT-SAFE: pure functions, no secrets.

   One yearly price, the same in year one and at every renewal, so there is
   never a cheap first year followed by a jump. It is set from the HIGHER of
   the registrar's register and renew costs, plus a margin that covers the
   card fee and the work of managing the domain.
   ========================================================================= */

/** Endings sold at launch. More are added here once their rules are handled. */
export const SUPPORTED_TLDS = ["com"] as const;

/** Added to the registrar's cost: 10% for payment fees, plus US$3 for Start50. */
const FEE_ALLOWANCE = 0.1;
const MARGIN_USD = 3;

/** The yearly price shown to the customer, rounded up to end in .99. Null if the name cannot be sold. */
export function retailPrice(q: Pick<DomainQuote, "available" | "premium" | "registerCost" | "renewCost">): number | null {
  if (!q.available || q.premium || q.registerCost == null || q.renewCost == null) return null;
  const cost = Math.max(q.registerCost, q.renewCost);
  const raw = cost * (1 + FEE_ALLOWANCE) + MARGIN_USD;
  return Math.ceil(raw + 0.01) - 0.01;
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
  if (!s.includes(".")) s = `${s.replace(/\s+/g, "")}.com`;
  s = s.replace(/\s+/g, "");
  const parts = s.split(".");
  if (parts.length !== 2) return { ok: false, error: "Use a simple name such as yourbusiness.com." };
  const [label, tld] = parts;
  if (!(SUPPORTED_TLDS as readonly string[]).includes(tld)) {
    return { ok: false, error: `We sell ${SUPPORTED_TLDS.map((t) => `.${t}`).join(", ")} names for now.` };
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
