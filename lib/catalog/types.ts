import { z } from "zod";

/* =========================================================================
   Central catalogue types. One typed source of truth for every service.
   PUBLIC fields are safe to send to the browser. INTERNAL commercial fields
   (costs, fees, margins) are admin-only and must never reach the client
   bundle — see lib/catalog/index.ts (toPublicProduct strips them).
   ========================================================================= */

export type Availability = "available" | "coming_soon" | "unavailable";
export type Cadence = "one-time" | "monthly" | "yearly";

export const packageSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number().nonnegative(),
  cadence: z.enum(["one-time", "monthly", "yearly"]),
  summary: z.string(),
  deliveryEstimate: z.string(),
  features: z.array(z.string()),
  highlight: z.boolean().optional(),
  /** Shown, but not yet on sale. */
  soon: z.boolean().optional(),
  /** Priced per customer: shown as "Price on request", never as a number. */
  quote: z.boolean().optional(),
  /** Built to order by our team today, by enquiry. The automated (instant) version is still
      coming, so it is labelled "Automated: coming soon" and gets an Enquire button. */
  enquiry: z.boolean().optional(),
  /** What the price buys, e.g. "per blog" or "50 blogs". */
  unit: z.string().optional(),
});
export type Package = z.infer<typeof packageSchema>;

export const addOnSchema = z.object({
  name: z.string(),
  price: z.number().nonnegative().optional(),
  cadence: z.enum(["one-time", "monthly", "yearly"]).optional(),
  note: z.string(),
});
export type AddOn = z.infer<typeof addOnSchema>;

export const recurringSchema = z.object({
  name: z.string(),
  price: z.number().nonnegative(),
  cadence: z.enum(["monthly", "yearly"]),
  note: z.string().optional(),
});
export type Recurring = z.infer<typeof recurringSchema>;

export const faqSchema = z.object({ q: z.string(), a: z.string() });

/** Admin-only economics. Never serialized to the public client. */
export const internalCommercialSchema = z.object({
  domainCost: z.number().nonnegative().optional(),
  hostingCost: z.number().nonnegative().optional(),
  aiUsageBudget: z.number().nonnegative().optional(),
  fulfilmentCost: z.number().nonnegative(),
  supportCost: z.number().nonnegative().optional(),
  paymentFeePct: z.number().nonnegative(),
  renewalCost: z.number().nonnegative().optional(),
  minContributionMargin: z.number(),
});
export type InternalCommercial = z.infer<typeof internalCommercialSchema>;

export const productSchema = z.object({
  id: z.string(),
  slug: z.string(),
  categorySlug: z.string(),
  name: z.string(),
  tagline: z.string(),
  description: z.string(),
  icon: z.string(),
  startingPrice: z.number().nonnegative(),
  startingCadence: z.enum(["one-time", "monthly", "yearly"]).default("one-time"),
  packages: z.array(packageSchema).min(1),
  included: z.array(z.string()),
  excluded: z.array(z.string()),
  deliveryEstimate: z.string(),
  eligibility: z.string().optional(),
  addOns: z.array(addOnSchema).optional(),
  recurring: z.array(recurringSchema).optional(),
  faqs: z.array(faqSchema).optional(),
  refund: z.string().optional(),
  availability: z.enum(["available", "coming_soon", "unavailable"]),
  popular: z.boolean().optional(),
  /** Every package is priced per customer. */
  quote: z.boolean().optional(),
  /**
   * How it is bought. "builder": in the website builder, paid online. "request": the customer
   * sends a request, Start50 confirms the scope and sends a payment link. Default "builder".
   */
  orderBy: z.enum(["builder", "request"]).optional(),
  internal: internalCommercialSchema,
});
export type Product = z.infer<typeof productSchema>;

/** Product with commercial economics removed — safe for the client. */
export type PublicProduct = Omit<Product, "internal">;

export const categorySchema = z.object({
  slug: z.string(),
  name: z.string(),
  tagline: z.string(),
  description: z.string(),
  icon: z.string(),
});
export type Category = z.infer<typeof categorySchema>;

/** Shared order lifecycle — defined in a schema-free, client-safe module. */
export { ORDER_STATES, type OrderState } from "./order-states";
