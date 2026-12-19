import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Service-role Supabase client for trusted server-side writes (bypasses RLS).
 * NEVER import this into client code — it holds the secret key.
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
