/* =========================================================================
   Service adapter INTERFACES. Phase 1 ships mock implementations only
   (see ./mock.ts). These contracts document what the real integrations must
   satisfy later (Stripe for payments, a registrar for domains, etc.) so the
   UI can be built against a stable surface and swapped to live adapters
   without touching the components.

   NOTHING here talks to a real provider. Every result is clearly flagged
   `sandbox: true`.
   ========================================================================= */

export type Cadence = "one-time" | "monthly" | "yearly";

export interface ChargeRequest {
  amount: number; // in whole currency units (USD)
  currency: "USD";
  description: string;
  customerEmail: string;
  /** Opaque reference so a later webhook can reconcile the order. */
  orderRef: string;
}

export interface ChargeResult {
  status: "succeeded" | "requires_action" | "failed";
  reference: string;
  processedAt: string;
  /** Always true in Phase 1 — no real money moves. */
  sandbox: boolean;
  message?: string;
}

export interface PaymentAdapter {
  /** Charge a one-off amount (first period of a subscription included). */
  charge(req: ChargeRequest): Promise<ChargeResult>;
}

export interface DomainQuote {
  domain: string;
  available: boolean;
  /** First-year price and renewal shown up front — never a surprise. */
  firstYearPrice: number;
  renewalPrice: number;
  currency: "USD";
  sandbox: boolean;
}

export interface DomainAdapter {
  /** Check availability + pricing for a desired domain. */
  check(domain: string): Promise<DomainQuote>;
}
