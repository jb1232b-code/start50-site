import "server-only";
import {
  DomainProviderError, type DomainProvider, type DomainQuote, type DomainState, type RegisteredDomain,
} from "../types";

/* =========================================================================
   Vercel as a registrar (Registrar API, read from vercel.com/docs on 30 Dec 2026).

   SWITCHED OFF. It is used only when VERCEL_REGISTRAR_ENABLED=1, and that must
   not be set until Vercel has confirmed in writing that Start50 may register
   domains for its customers with the customer as legal owner.

   Not yet exercised against the real service: Vercel has no test system, so the
   first real run costs one domain. Before enabling, buy one name on purpose and
   check the retry behaviour (the buy call has no documented duplicate guard).
   ========================================================================= */

const API = "https://api.vercel.com";

export function vercelRegistrarEnabled(): boolean {
  return process.env.VERCEL_REGISTRAR_ENABLED === "1" && !!process.env.VERCEL_API_TOKEN && !!process.env.VERCEL_TEAM_ID;
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  if (!vercelRegistrarEnabled()) throw new DomainProviderError("The Vercel registrar is switched off.", "auth");
  const sep = path.includes("?") ? "&" : "?";
  let res: Response;
  try {
    res = await fetch(`${API}${path}${sep}teamId=${encodeURIComponent(process.env.VERCEL_TEAM_ID!)}`, {
      method,
      headers: { Authorization: `Bearer ${process.env.VERCEL_API_TOKEN}`, ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(20_000),
      cache: "no-store",
    });
  } catch {
    throw new DomainProviderError("Vercel did not answer in time.", "temporary");
  }
  const json = (await res.json().catch(() => ({}))) as { message?: string; error?: { message?: string } } & T;
  if (res.ok) return json;
  const message = (json.message ?? json.error?.message ?? `HTTP ${res.status}`).slice(0, 300);
  if (res.status === 401 || res.status === 403) throw new DomainProviderError(message, "auth");
  if (res.status === 429 || res.status >= 500) throw new DomainProviderError(message, "temporary");
  if (/not available|unavailable|already/i.test(message)) throw new DomainProviderError(message, "unavailable");
  if (/price/i.test(message)) throw new DomainProviderError(message, "price_changed");
  throw new DomainProviderError(message, "rejected");
}

const enc = encodeURIComponent;
type Order = { orderId: string; status?: "draft" | "purchasing" | "completed" | "failed"; error?: unknown };
type DomainInfo = { domain: { name: string; expiresAt: number | null; renew?: boolean; verified?: boolean } };

/** Wait for Vercel to finish an order (a purchase is confirmed asynchronously). */
async function settle(orderId: string): Promise<void> {
  for (let i = 0; i < 15; i++) {
    const o = await call<Order>("GET", `/v1/registrar/orders/${enc(orderId)}`);
    if (o.status === "completed") return;
    if (o.status === "failed") throw new DomainProviderError(`Vercel could not complete the order: ${JSON.stringify(o.error ?? "").slice(0, 200)}`, "rejected");
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new DomainProviderError("The Vercel order is still in progress.", "temporary");
}

async function expiry(name: string): Promise<string> {
  const { domain } = await call<DomainInfo>("GET", `/v5/domains/${enc(name)}`);
  return new Date(domain.expiresAt ?? Date.now() + 365 * 86_400_000).toISOString();
}

export const vercelRegistrar: DomainProvider = {
  id: "vercel",

  async search() { return []; }, // Vercel prices exact names; ideas come from the other registrars

  async quote(names) {
    return Promise.all(names.map(async (name): Promise<DomainQuote> => {
      const [a, p] = await Promise.all([
        call<{ available: boolean }>("GET", `/v1/registrar/domains/${enc(name)}/availability`),
        call<{ purchasePrice: number | null; renewalPrice: number | null }>("GET", `/v1/registrar/domains/${enc(name)}/price?years=1`).catch(() => null),
      ]);
      return { name, available: a.available && p?.purchasePrice != null, premium: false, registerCost: p?.purchasePrice ?? null, renewCost: p?.renewalPrice ?? null };
    }));
  },

  async register(name, owner, { expectedCost }): Promise<RegisteredDomain> {
    const order = await call<Order>("POST", `/v1/registrar/domains/${enc(name)}/buy`, {
      autoRenew: false, // Start50 renews only when the customer has paid for the next year
      years: 1,
      expectedPrice: expectedCost,
      contactInformation: {
        firstName: owner.firstName, lastName: owner.lastName, email: owner.email, phone: owner.phone,
        address1: owner.address1, ...(owner.address2 ? { address2: owner.address2 } : {}),
        city: owner.city, state: owner.state, zip: owner.zip, country: owner.country,
        ...(owner.companyName ? { companyName: owner.companyName } : {}),
      },
    });
    await settle(order.orderId);
    return { name, expiresAt: await expiry(name), providerOrderId: order.orderId, providerCost: expectedCost };
  },

  async renew(name, { expectedCost }) {
    const order = await call<Order>("POST", `/v1/registrar/domains/${enc(name)}/renew`, { years: 1, expectedPrice: expectedCost });
    await settle(order.orderId);
    return { name, expiresAt: await expiry(name), providerOrderId: order.orderId, providerCost: expectedCost };
  },

  async state(name): Promise<DomainState> {
    const { domain } = await call<DomainInfo>("GET", `/v5/domains/${enc(name)}`);
    return {
      name,
      expiresAt: new Date(domain.expiresAt ?? 0).toISOString(),
      locked: true,
      autorenew: domain.renew === true,
      transferLockedUntil: null,
      // Vercel emails the owner to confirm when their address differs from the team owner's;
      // its API does not report whether that has been done.
      registrantVerified: true,
      verificationId: null,
    };
  },

  // A domain bought at Vercel uses Vercel's own DNS and is wired up when it is added to the project.
  async setWebRecords() {},
  async resendVerification() {},

  async getAuthCode(name) {
    return (await call<{ authCode: string }>("GET", `/v1/registrar/domains/${enc(name)}/auth-code`)).authCode;
  },

  async setLock() {}, // not offered by the Registrar API

  async refund() {
    throw new DomainProviderError("Vercel does not offer a refund through its API; handle this one by hand.", "rejected");
  },

  async balance() { return Number.POSITIVE_INFINITY; }, // billed to the team's card, no prepaid balance
};
