import "server-only";
import { sendAlert } from "@/lib/ops/alert";
import type { DomainProvider, DomainQuote } from "./types";
import { cheapestOffers, type Offer } from "./choose";
import { namecom } from "./providers/namecom";
import { mockRegistrar } from "./providers/mock";
import { vercelRegistrar, vercelRegistrarEnabled } from "./providers/vercel";

/* =========================================================================
   The registrars Start50 can buy from. Several are connected on purpose:
   each search asks all of them and offers the customer the cheapest, and if
   one is down the others keep selling. Adding a registrar = one adapter file
   plus one line here.
   ========================================================================= */

const namecomConfigured = () => {
  const live = process.env.NAMECOM_ENV === "live";
  return !!process.env.NAMECOM_USERNAME && !!(live ? process.env.NAMECOM_TOKEN : process.env.NAMECOM_TEST_TOKEN);
};

/** Every registrar whose account details are present. DOMAIN_PROVIDER=mock forces the in-memory one (tests, previews). */
export function activeProviders(): DomainProvider[] {
  if (process.env.DOMAIN_PROVIDER === "mock") return [mockRegistrar];
  const list: DomainProvider[] = [];
  if (namecomConfigured()) list.push(namecom);
  // Off until Vercel confirms in writing that registering domains for customers is permitted.
  if (vercelRegistrarEnabled()) list.push(vercelRegistrar);
  return list;
}

export function registrarConfigured(): boolean {
  return activeProviders().length > 0;
}

/** The adapter that holds an existing domain, by the id stored with it. */
export function providerById(id: string | null): DomainProvider {
  if (id === "mock") return mockRegistrar;
  if (id === "vercel") return vercelRegistrar;
  return namecom;
}

/** Ask every registrar about these names. A registrar that fails is skipped (and alarmed), not fatal. */
export async function quoteAll(names: string[], providers = activeProviders()): Promise<{ provider: string; quotes: DomainQuote[] }[]> {
  const settled = await Promise.allSettled(providers.map((p) => p.quote(names)));
  const answered: { provider: string; quotes: DomainQuote[] }[] = [];
  settled.forEach((r, i) => {
    if (r.status === "fulfilled") answered.push({ provider: providers[i].id, quotes: r.value });
    else void sendAlert(`registrar:${providers[i].id}`, "Website alert: a domain registrar is not answering", `${providers[i].id}: ${String(r.reason?.message ?? r.reason).slice(0, 200)}`);
  });
  return answered;
}

/** The cheapest available offer for each name, across all registrars. */
export async function bestOffers(names: string[]): Promise<Offer[]> {
  if (!names.length) return [];
  return cheapestOffers(names, await quoteAll(names));
}
