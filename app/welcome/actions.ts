"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { getClaimInfo } from "@/lib/db/records";

export type CreateAccountResult =
  | { ok: true }
  | { ok: false; code: "invalid" | "claimed" | "exists" | "weak" | "error"; message: string };

/**
 * Create the buyer's account straight from the welcome step, without waiting on a
 * confirmation email (the built-in mailer is too rate-limited to depend on).
 *
 * Safe-guards: only the holder of the order's one-time token can call this, and only for the
 * email that was given at checkout. If that email already belongs to an account that has
 * signed in before, nothing is changed — the buyer is asked to sign in instead.
 */
export async function createOwnerAccount(input: { orderId: string; token: string; password: string }): Promise<CreateAccountResult> {
  const info = await getClaimInfo(input.orderId, input.token);
  if (!info.valid || !info.email) return { ok: false, code: "invalid", message: "This link is not valid." };
  if (info.ownerId) return { ok: false, code: "claimed", message: "This website already has an account. Please sign in." };
  if (input.password.length < 10) return { ok: false, code: "weak", message: "Use at least 10 characters." };

  const email = info.email.trim().toLowerCase();
  const admin = createAdminClient();
  const created = await admin.auth.admin.createUser({ email, password: input.password, email_confirm: true });
  if (!created.error) return { ok: true };

  // The email is already registered. Our own invitation (sent at purchase) creates an account
  // that has never signed in — finishing it here is fine. A real, used account is left alone.
  const link = await admin.auth.admin.generateLink({ type: "magiclink", email });
  const existing = link.data?.user;
  if (existing && !existing.last_sign_in_at) {
    const upd = await admin.auth.admin.updateUserById(existing.id, { password: input.password, email_confirm: true });
    if (!upd.error) return { ok: true };
    return { ok: false, code: "error", message: upd.error.message };
  }
  return { ok: false, code: "exists", message: "You already have a Start50 account with this email. Sign in to add this website to it." };
}
