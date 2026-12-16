/* =========================================================================
   MOCK adapter implementations (Phase 1). Client-safe: no secrets, no
   network calls to real providers. Results are deterministic and always
   flagged `sandbox: true`. Swap these for live adapters in Phase 2.
   ========================================================================= */

import type {
  PaymentAdapter,
  DomainAdapter,
  ChargeRequest,
  ChargeResult,
  DomainQuote,
} from "./types";

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

/** Mock payment — always "succeeds" after a short, visible delay. */
export const mockPayment: PaymentAdapter = {
  async charge(req: ChargeRequest): Promise<ChargeResult> {
    await delay(900);
    return {
      status: "succeeded",
      reference: `sbx_${Math.random().toString(36).slice(2, 10)}`,
      processedAt: new Date().toISOString(),
      sandbox: true,
      message: "Sandbox payment — no card was charged.",
    };
  },
};

const PREMIUM = /^(app|shop|ai|crypto|cloud|pay|get|my)[a-z]*\.(com|io)$/i;

/** Mock domain check — deterministic availability + indicative pricing. */
export const mockDomain: DomainAdapter = {
  async check(domainRaw: string): Promise<DomainQuote> {
    await delay(500);
    const domain = domainRaw.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    // Deterministic pseudo-availability from the name length.
    const available = domain.length > 0 && domain.replace(/\W/g, "").length % 3 !== 0;
    const premium = PREMIUM.test(domain);
    return {
      domain,
      available,
      firstYearPrice: premium ? 39 : 15,
      renewalPrice: premium ? 39 : 15,
      currency: "USD",
      sandbox: true,
    };
  },
};
