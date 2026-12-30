/* =========================================================================
   Checkout + order types. CLIENT-SAFE (no server-only import) — these flow
   through client components and localStorage. Prices here are public figures
   already stripped of internal economics.
   ========================================================================= */

import type { Cadence } from "@/lib/adapters/types";
import type { OrderState } from "@/lib/catalog/order-states";

export type { Cadence };

export type LineAddOn = {
  name: string;
  price?: number;
  cadence?: Cadence;
};

/** A single configured line in the cart / order. */
export type CartItem = {
  key: string; // unique line id
  productId: string;
  productSlug: string;
  categorySlug: string;
  productName: string;
  icon: string;
  packageId: string;
  packageName: string;
  price: number;
  cadence: Cadence;
  deliveryEstimate: string;
  addOns: LineAddOn[];
  /** Configurator answers (plain, serializable). */
  config?: Record<string, string | string[]>;
  /** Marks a Business Launch Kit (scope confirmed before work begins). */
  isKit?: boolean;
};

export type Customer = {
  name: string;
  email: string;
  company?: string;
  phone?: string;
};

export type TimelineEntry = {
  state: OrderState;
  at: string;
  note?: string;
};

export type Order = {
  id: string;
  createdAt: string;
  customer: Customer;
  items: CartItem[];
  dueToday: number;
  tax: number;
  recurring: { name: string; price: number; cadence: Cadence }[];
  currency: "USD";
  state: OrderState;
  timeline: TimelineEntry[];
  paymentRef: string;
  attribution?: Record<string, string>;
  /** True for mock/sandbox orders; false once paid through the real (test/live) gateway. */
  sandbox: boolean;
  /** One-time account-claim link for a guest purchase: only the token's SHA-256 is stored. */
  claim?: { hash: string; usedAt?: string | null };
  /** Set on a portal feature purchase (not a website order): what was bought, for which site. */
  feature?: {
    key: string; siteId: string; /** Catalogue price in USD. */ amount: number; sessionId?: string; paidAt?: string;
    /** For a domain purchase: the domain row this order pays for. */
    domainId?: string; domainName?: string;
    /** What Stripe actually charged (minor units, in the currency the customer paid in). */
    charged?: { amount: number | null; currency: string | null };
  };
};
