import type { DomainQuote } from "./types";

/* Picking a registrar for a name. Pure logic, no network: easy to test and to reason about. */

export interface Offer extends DomainQuote {
  /** Which registrar this price comes from. */
  provider: string;
}

/**
 * The best offer for each name across all registrars that answered: the lowest first-year
 * cost, then the lowest renewal cost. A registrar that is down simply contributes nothing,
 * so the others keep selling. A name is "taken" only if no registrar can register it.
 */
export function cheapestOffers(names: string[], byProvider: { provider: string; quotes: DomainQuote[] }[]): Offer[] {
  return names.map((name) => {
    const offers = byProvider
      .map(({ provider, quotes }) => ({ provider, q: quotes.find((x) => x.name === name) }))
      .filter((o): o is { provider: string; q: DomainQuote } => !!o.q);
    const sellable = offers
      .filter((o) => o.q.available && !o.q.premium && o.q.registerCost != null && o.q.renewCost != null)
      .sort((a, b) => a.q.registerCost! - b.q.registerCost! || a.q.renewCost! - b.q.renewCost!);
    if (sellable.length) return { ...sellable[0].q, provider: sellable[0].provider };
    const any = offers[0];
    return any ? { ...any.q, provider: any.provider } : { name, provider: "", available: false, premium: false, registerCost: null, renewCost: null, reason: "no registrar answered" };
  });
}

/**
 * At the moment of purchase: the registrar to buy from, given fresh quotes. The customer has
 * already paid a price based on `quotedCost`, so only a registrar at or below that cost is
 * acceptable. The registrar originally quoted is preferred when it is still among the cheapest.
 */
export function pickForPurchase(
  name: string, quotedCost: number, preferred: string | null, byProvider: { provider: string; quotes: DomainQuote[] }[],
): { provider: string; cost: number } | null {
  const ok = byProvider
    .map(({ provider, quotes }) => ({ provider, q: quotes.find((x) => x.name === name) }))
    .filter((o) => o.q?.available && !o.q.premium && o.q.registerCost != null && o.q.registerCost <= quotedCost + 0.005)
    .map((o) => ({ provider: o.provider, cost: o.q!.registerCost! }))
    .sort((a, b) => a.cost - b.cost);
  if (!ok.length) return null;
  return ok.find((o) => o.provider === preferred && o.cost <= ok[0].cost + 0.005) ?? ok[0];
}
