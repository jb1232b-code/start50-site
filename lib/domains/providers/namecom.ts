import "server-only";
import {
  DomainProviderError, type DomainProvider, type DomainQuote, type DomainState,
  type RegisteredDomain, type RegistrantContact, type WebTarget,
} from "../types";

/* =========================================================================
   Name.com adapter (Core API v1, REST, HTTP Basic auth).
   Reference: docs.name.com and the published OpenAPI file, read 30 Dec 2026.

   NAMECOM_ENV decides which side is used:
     "live"     real domains, real money        (api.name.com)
     otherwise  the sandbox, nothing is real    (api.dev.name.com, username + "-test")
   The default is the sandbox, so nothing can be bought by accident.
   ========================================================================= */

const TIMEOUT_MS = 20_000;

type SearchResult = {
  domainName: string; purchasable: boolean; premium?: boolean;
  purchasePrice?: number; renewalPrice?: number; purchaseType?: string; reason?: string;
};
type DomainBody = {
  domainName: string; expireDate: string; locked: boolean; autorenewEnabled: boolean;
  transferLockExpiresAt?: string | null;
  contacts?: { registrant?: { isVerified?: boolean; verificationId?: number | null } };
};
type DnsRecord = { id: number; host?: string | null; type?: string | null; answer?: string };

function config() {
  const live = process.env.NAMECOM_ENV === "live";
  const user = process.env.NAMECOM_USERNAME;
  const token = live ? process.env.NAMECOM_TOKEN : process.env.NAMECOM_TEST_TOKEN;
  if (!user || !token) throw new DomainProviderError("The registrar is not configured.", "auth");
  return {
    live,
    base: live ? "https://api.name.com" : "https://api.dev.name.com",
    auth: `Basic ${Buffer.from(`${live ? user : `${user}-test`}:${token}`).toString("base64")}`,
  };
}

async function call<T>(method: string, path: string, body?: unknown, idempotencyKey?: string): Promise<T> {
  const { base, auth } = config();
  let res: Response;
  try {
    res = await fetch(`${base}${path}`, {
      method,
      headers: {
        Authorization: auth,
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(idempotencyKey ? { "X-Idempotency-Key": idempotencyKey } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch {
    throw new DomainProviderError("The registrar did not answer in time.", "temporary");
  }
  if (res.ok) return (res.status === 204 ? undefined : await res.json().catch(() => undefined)) as T;

  const detail = ((await res.json().catch(() => ({}))) as { message?: string; details?: string });
  const message = [detail.message, detail.details].filter(Boolean).join(": ").slice(0, 300) || `HTTP ${res.status}`;
  if (res.status === 401 || res.status === 403) throw new DomainProviderError(message, "auth");
  if (res.status === 429 || res.status >= 500) throw new DomainProviderError(message, "temporary");
  if (res.status === 402) throw new DomainProviderError(`Registrar balance too low: ${message}`, "rejected");
  if (/not available|already registered|taken|unavailable/i.test(message)) throw new DomainProviderError(message, "unavailable");
  if (/price/i.test(message)) throw new DomainProviderError(message, "price_changed");
  throw new DomainProviderError(message, "rejected");
}

const toQuote = (r: SearchResult): DomainQuote => ({
  name: r.domainName.toLowerCase(),
  // Only an ordinary new registration counts: aftermarket, expiring and backorder names are not sold.
  available: r.purchasable === true && (r.purchaseType ?? "registration") === "registration",
  premium: r.premium === true,
  registerCost: r.purchasePrice ?? null,
  renewCost: r.renewalPrice ?? null,
  reason: r.reason,
});

const enc = (name: string) => encodeURIComponent(name);

export const namecom: DomainProvider = {
  id: "namecom",

  async search(keyword, tlds) {
    const out = await call<{ results?: SearchResult[] }>("POST", "/core/v1/domains:search", {
      keyword, tldFilter: tlds, purchaseType: "registration", timeout: 5000,
    });
    return (out.results ?? []).map(toQuote);
  },

  async quote(names) {
    if (!names.length) return [];
    const out = await call<{ results?: SearchResult[] }>("POST", "/core/v1/domains:checkAvailability", {
      domainNames: names.slice(0, 50), purchaseType: "registration",
    });
    const found = new Map((out.results ?? []).map((r) => [r.domainName.toLowerCase(), toQuote(r)]));
    return names.map((n) => found.get(n) ?? { name: n, available: false, premium: false, registerCost: null, renewCost: null, reason: "not returned" });
  },

  async register(name, owner, { key, expectedCost }) {
    const contact = { ...owner, companyName: owner.companyName || null, address2: owner.address2 || null };
    const out = await call<{ domain: DomainBody; order: number; totalPaid: number }>("POST", "/core/v1/domains", {
      domain: {
        domainName: name,
        // The customer is the owner of record on every contact role.
        contacts: { registrant: contact, admin: contact, tech: contact, billing: contact },
        privacyEnabled: true,
        locked: true,
        // Start50 renews only when the customer has paid for the next year.
        autorenewEnabled: false,
      },
      purchasePrice: expectedCost,
      purchaseType: "registration",
      years: 1,
    }, key);
    return { name: out.domain.domainName.toLowerCase(), expiresAt: out.domain.expireDate, providerOrderId: String(out.order), providerCost: out.totalPaid };
  },

  async renew(name, { expectedCost }) {
    const out = await call<{ domain: DomainBody; order: number; totalPaid: number }>("POST", `/core/v1/domains/${enc(name)}:renew`, {
      purchasePrice: expectedCost, years: 1,
    });
    return { name, expiresAt: out.domain.expireDate, providerOrderId: String(out.order), providerCost: out.totalPaid };
  },

  async state(name): Promise<DomainState> {
    const d = await call<DomainBody>("GET", `/core/v1/domains/${enc(name)}`);
    const reg = d.contacts?.registrant;
    return {
      name,
      expiresAt: d.expireDate,
      locked: d.locked,
      autorenew: d.autorenewEnabled,
      transferLockedUntil: d.transferLockExpiresAt ?? null,
      registrantVerified: reg?.isVerified !== false,
      verificationId: reg?.verificationId != null ? String(reg.verificationId) : null,
    };
  },

  async setWebRecords(name, target) {
    const list = await call<{ records?: DnsRecord[] }>("GET", `/core/v1/domains/${enc(name)}/records`);
    const isApex = (r: DnsRecord) => !r.host || r.host === "@";
    // Remove only what would conflict with the website: address records on the bare domain
    // and anything on "www". Mail (MX), TXT and every other name are never touched.
    const stale = (list?.records ?? []).filter((r) =>
      (isApex(r) && ["A", "AAAA", "ANAME"].includes(r.type ?? "")) ||
      (r.host === "www" && ["A", "AAAA", "CNAME", "ANAME"].includes(r.type ?? "")));
    const keepApex = stale.find((r) => isApex(r) && r.type === "A" && r.answer === target.apexA);
    const keepWww = stale.find((r) => r.host === "www" && r.type === "CNAME" && r.answer?.replace(/\.$/, "") === target.wwwCname);
    for (const r of stale) {
      if (r === keepApex || r === keepWww) continue;
      await call("DELETE", `/core/v1/domains/${enc(name)}/records/${r.id}`);
    }
    if (!keepApex) await call("POST", `/core/v1/domains/${enc(name)}/records`, { host: "", type: "A", answer: target.apexA, ttl: 300 });
    if (!keepWww) await call("POST", `/core/v1/domains/${enc(name)}/records`, { host: "www", type: "CNAME", answer: target.wwwCname, ttl: 300 });
  },

  async resendVerification(verificationId) {
    await call("POST", `/core/v1/contacts/verify/${enc(verificationId)}:resend`, {});
  },

  async getAuthCode(name) {
    return (await call<{ authCode: string }>("GET", `/core/v1/domains/${enc(name)}:getAuthCode`)).authCode;
  },

  async setLock(name, locked) {
    await call("POST", `/core/v1/domains/${enc(name)}:${locked ? "lock" : "unlock"}`, {});
  },

  async refund(providerOrderId, key) {
    // Possible only inside the registry's short grace period after registration (about 5 days for .com).
    const order = await call<{ orderItems?: { id: number; isRefundable?: boolean }[] }>("GET", `/core/v1/orders/${enc(providerOrderId)}`);
    const itemIds = (order.orderItems ?? []).filter((i) => i.isRefundable !== false).map((i) => i.id);
    if (!itemIds.length) throw new DomainProviderError("The registrar order has no refundable items.", "rejected");
    const out = await call<{ totalRefundAmount: number }>("POST", "/core/v1/refund", { orderId: Number(providerOrderId), orderItemIds: itemIds }, key);
    return { refunded: out.totalRefundAmount };
  },

  async balance() {
    return (await call<{ balance: number }>("GET", "/core/v1/accountinfo/balance")).balance;
  },
};

/** True when real domains would be bought. Shown in the admin page so the mode is never a guess. */
export function registrarIsLive(): boolean {
  return process.env.NAMECOM_ENV === "live";
}
