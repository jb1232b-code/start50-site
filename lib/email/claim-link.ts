import "server-only";
import { createClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { SITE_ORIGIN } from "@/lib/site-origin";

/**
 * Email the buyer their one-time "create your account" link.
 *
 * TRANSPORT: Supabase's built-in auth mailer (owner's choice for now). It is rate-limited to a
 * few messages per hour, so this is BEST-EFFORT — the welcome step shown right after payment is
 * the primary path and never depends on this email. To move to SMTP or a sending service
 * later, replace the body of this one function; nothing else changes.
 *
 * A new email gets an invitation (creates the account, signs them in via the link); an email
 * that already has an account gets a sign-in link. Either way the link lands on /claim/link,
 * which completes the claim.
 */
export async function sendClaimEmail(email: string, orderId: string, token: string): Promise<void> {
  const to = (email ?? "").trim().toLowerCase();
  if (!to) return;
  const redirectTo = `${SITE_ORIGIN}/claim/link?order=${encodeURIComponent(orderId)}&t=${encodeURIComponent(token)}`;
  try {
    const admin = createAdminClient();
    const { error } = await admin.auth.admin.inviteUserByEmail(to, { redirectTo });
    if (!error) return;
    // Already registered → send a one-time sign-in link instead (never creates a user).
    const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error: e2 } = await anon.auth.signInWithOtp({ email: to, options: { shouldCreateUser: false, emailRedirectTo: redirectTo } });
    if (e2) console.error(`[claim-email] not sent for order ${orderId}: ${e2.message.slice(0, 120)}`);
  } catch (e) {
    console.error(`[claim-email] failed for order ${orderId}: ${e instanceof Error ? e.message.slice(0, 120) : "error"}`);
  }
}
