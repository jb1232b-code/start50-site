import "server-only";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** Emails allowed into /admin — START50_ADMIN_EMAILS, comma-separated (add more admins there). */
export function adminEmails(): string[] {
  return (process.env.START50_ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
}

/**
 * Gate for every admin page. Signed out → the login page (returning to `nextPath`);
 * signed in but not an admin → 404, so the area's existence isn't confirmed to customers.
 * Returns the admin's email.
 */
export async function requireAdmin(nextPath = "/admin"): Promise<string> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  const email = (user.email ?? "").toLowerCase();
  if (!email || !adminEmails().includes(email)) notFound();
  return email;
}
