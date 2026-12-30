import { DomainProviderError, type DomainProvider, type DomainQuote, type DomainState, type WebTarget } from "../types";

/* A registrar that exists only in memory, for tests and for building screens before the
   real account is connected. Names containing "taken" are unavailable, "premium" are
   premium, "fail" refuse to register and "slow" fail once with a retryable error. */
const registered = new Map<string, { expiresAt: string; key: string; records: WebTarget | null; locked: boolean; verified: boolean }>();
const seenSlow = new Set<string>();
let orders = 1000;

const quoteOf = (name: string): DomainQuote => ({
  name,
  available: !name.includes("taken") && !registered.has(name),
  premium: name.includes("premium"),
  registerCost: name.includes("premium") ? 950 : 12.4,
  renewCost: 15.1,
});

export const mockRegistrar: DomainProvider & { reset(): void; verify(name: string): void } = {
  id: "mock",
  async search(keyword, tlds) {
    const base = keyword.toLowerCase().replace(/[^a-z0-9]+/g, "");
    return tlds.flatMap((t) => [`${base}.${t}`, `get${base}.${t}`, `${base}co.${t}`]).map(quoteOf);
  },
  async quote(names) { return names.map(quoteOf); },
  async register(name, _owner, { key, expectedCost }) {
    const existing = registered.get(name);
    if (existing) {
      if (existing.key === key) return { name, expiresAt: existing.expiresAt, providerOrderId: "1000", providerCost: expectedCost }; // safe retry
      throw new DomainProviderError("Domain is not available", "unavailable");
    }
    if (name.includes("slow") && !seenSlow.has(name)) { seenSlow.add(name); throw new DomainProviderError("timeout", "temporary"); }
    if (name.includes("fail")) throw new DomainProviderError("Registry refused the registration", "rejected");
    if (!quoteOf(name).available) throw new DomainProviderError("Domain is not available", "unavailable");
    if (Math.abs(expectedCost - quoteOf(name).registerCost!) > 0.001) throw new DomainProviderError("Purchase price does not match", "price_changed");
    const expiresAt = new Date(Date.now() + 365 * 86_400_000).toISOString();
    registered.set(name, { expiresAt, key, records: null, locked: true, verified: false });
    return { name, expiresAt, providerOrderId: String(++orders), providerCost: expectedCost };
  },
  async renew(name, { expectedCost }) {
    const d = registered.get(name);
    if (!d) throw new DomainProviderError("Unknown domain", "rejected");
    d.expiresAt = new Date(new Date(d.expiresAt).getTime() + 365 * 86_400_000).toISOString();
    return { name, expiresAt: d.expiresAt, providerOrderId: String(++orders), providerCost: expectedCost };
  },
  async state(name): Promise<DomainState> {
    const d = registered.get(name);
    if (!d) throw new DomainProviderError("Unknown domain", "rejected");
    return { name, expiresAt: d.expiresAt, locked: d.locked, autorenew: false, transferLockedUntil: null, registrantVerified: d.verified, verificationId: d.verified ? null : "1" };
  },
  async setWebRecords(name, target) {
    const d = registered.get(name);
    if (!d) throw new DomainProviderError("Unknown domain", "rejected");
    d.records = target;
  },
  async resendVerification() {},
  async getAuthCode(name) { return `AUTH-${name}`; },
  async setLock(name, locked) { const d = registered.get(name); if (d) d.locked = locked; },
  async refund() { return { refunded: 12.4 }; },
  async balance() { return 250; },
  reset() { registered.clear(); seenSlow.clear(); orders = 1000; },
  verify(name) { const d = registered.get(name); if (d) d.verified = true; },
};
