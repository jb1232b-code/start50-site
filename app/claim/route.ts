import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { claimOrder } from "@/lib/db/records";
import { claimPath } from "@/lib/site-origin";

/**
 * Completes an account claim: attaches a guest purchase (order + site) to the signed-in
 * account, using the one-time token from the welcome step or the emailed link.
 * Not signed in → the login page, returning here afterwards.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const orderId = searchParams.get("order") ?? "";
  const token = searchParams.get("t") ?? "";
  const setpw = searchParams.get("setpw") === "1";
  if (!orderId || !token) return NextResponse.redirect(`${origin}/portal`);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.redirect(`${origin}/login?next=${encodeURIComponent(claimPath(orderId, token))}`);
  }

  const result = await claimOrder(orderId, token, user.id);
  if (result === "ok" || result === "already-yours") {
    return NextResponse.redirect(`${origin}/portal?claimed=1${setpw ? "&setpw=1" : ""}`);
  }
  return NextResponse.redirect(`${origin}/welcome/${encodeURIComponent(orderId)}?problem=${result}`);
}
