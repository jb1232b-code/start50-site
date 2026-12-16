/* =========================================================================
   Order lifecycle states. CLIENT-SAFE on purpose — kept in its own module
   (no Zod schemas, no commercial data) so client code can import the value
   without pulling the catalogue's internal-commercial schema key names into
   the browser bundle. Re-exported from ./types for convenience.
   ========================================================================= */

export const ORDER_STATES = [
  "draft",
  "payment_pending",
  "paid",
  "queued",
  "building",
  "review",
  "approved",
  "publishing",
  "live",
  "failed",
  "cancelled",
  "refunded",
  "action_required",
] as const;

export type OrderState = (typeof ORDER_STATES)[number];
