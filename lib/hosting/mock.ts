import type { HostingProvider } from "./types";

/** In-memory host for tests: a domain becomes connected the second time its status is asked. */
const added = new Map<string, number>();
export const mockHosting: HostingProvider & { reset(): void } = {
  id: "mock",
  async target() { return { apexA: "76.76.21.21", wwwCname: "cname.vercel-dns.com" }; },
  async addDomain(name) { if (!added.has(name)) added.set(name, 0); },
  async domainStatus(name) {
    if (!added.has(name)) return { connected: false, secure: false, detail: "not added" };
    const asked = added.get(name)! + 1;
    added.set(name, asked);
    return asked >= 2 ? { connected: true, secure: true } : { connected: false, secure: false, detail: "waiting for DNS" };
  },
  async removeDomain(name) { added.delete(name); },
  reset() { added.clear(); },
};
