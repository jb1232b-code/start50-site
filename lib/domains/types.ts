/* =========================================================================
   The contract between Start50 and a domain registrar.

   The rest of the app talks to this interface only. Which company sits behind
   it (Name.com today) is a detail of one adapter file, so a second registrar
   later is a new adapter, not a change to the portal.

   Prices here are WHOLESALE (what the registrar charges Start50, in USD).
   What the customer pays is decided in ./pricing.ts.
   ========================================================================= */

/** The legal owner of a domain. Always the customer, never Start50. */
export interface RegistrantContact {
  firstName: string;
  lastName: string;
  /** Leave empty for an individual: registry rules treat a named organisation as the owner. */
  companyName?: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  zip: string;
  /** ISO 3166-1 alpha-2, e.g. "SG". */
  country: string;
  email: string;
  /** E.164, e.g. "+6581234567". */
  phone: string;
}

export interface DomainQuote {
  name: string;
  /** Can be registered right now as an ordinary new registration. */
  available: boolean;
  /** Specially priced name. Not sold at launch. */
  premium: boolean;
  registerCost: number | null;
  renewCost: number | null;
  reason?: string;
}

export interface RegisteredDomain {
  name: string;
  expiresAt: string;
  /** The registrar's own order number, needed for a registrar-side refund. */
  providerOrderId: string;
  providerCost: number;
}

export interface DomainState {
  name: string;
  expiresAt: string;
  locked: boolean;
  autorenew: boolean;
  /** Earliest date the registry allows a transfer to another registrar. */
  transferLockedUntil: string | null;
  /** False until the owner confirms their email (registry rule: within 15 days). */
  registrantVerified: boolean;
  verificationId: string | null;
}

/** Where a domain's web traffic should go. Only these records are ever touched. */
export interface WebTarget {
  /** Address for the bare domain (example.com). */
  apexA: string;
  /** Name that www.example.com points to. */
  wwwCname: string;
}

export class DomainProviderError extends Error {
  constructor(message: string, readonly kind: "unavailable" | "price_changed" | "rejected" | "temporary" | "auth") {
    super(message);
  }
  /** Worth trying again later (timeouts, rate limits, registrar outage). */
  get retryable(): boolean { return this.kind === "temporary"; }
}

export interface DomainProvider {
  readonly id: string;
  /** Ideas for a keyword, limited to the given endings. */
  search(keyword: string, tlds: string[]): Promise<DomainQuote[]>;
  /** Definitive availability and cost for exact names. Call again right before taking payment. */
  quote(names: string[]): Promise<DomainQuote[]>;
  /**
   * Register for one year with the customer as owner. `key` makes a retry safe: the same key
   * never buys twice. `expectedCost` guards against a price that moved since the quote.
   */
  register(name: string, owner: RegistrantContact, opts: { key: string; expectedCost: number }): Promise<RegisteredDomain>;
  renew(name: string, opts: { expectedCost: number }): Promise<RegisteredDomain>;
  state(name: string): Promise<DomainState>;
  /** Point the bare domain and www at the website. Mail and every other record are left alone. */
  setWebRecords(name: string, target: WebTarget): Promise<void>;
  resendVerification(verificationId: string): Promise<void>;
  /** The code the owner needs to move the domain to another registrar. */
  getAuthCode(name: string): Promise<string>;
  setLock(name: string, locked: boolean): Promise<void>;
  /** Undo a registration at the registrar where its rules allow (used when a later step cannot be completed). */
  refund(providerOrderId: string, key: string): Promise<{ refunded: number }>;
  /** Prepaid balance left at the registrar, for the admin page and low-balance alarms. */
  balance(): Promise<number>;
}
