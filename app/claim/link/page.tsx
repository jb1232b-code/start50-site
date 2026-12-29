"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

/**
 * Landing page for the emailed one-time link. Supabase can deliver the sign-in in three
 * shapes depending on the email template and flow; accept all of them, establish the session,
 * then hand over to /claim to attach the purchase to the account.
 */
export default function ClaimLinkPage() {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const url = new URL(window.location.href);
      const order = url.searchParams.get("order") ?? "";
      const t = url.searchParams.get("t") ?? "";
      const go = (setpw: boolean) =>
        window.location.replace(`/claim?order=${encodeURIComponent(order)}&t=${encodeURIComponent(t)}${setpw ? "&setpw=1" : ""}`);

      try {
        const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
        const access = hash.get("access_token"), refresh = hash.get("refresh_token");
        const tokenHash = url.searchParams.get("token_hash"), type = url.searchParams.get("type");
        const code = url.searchParams.get("code");

        if (access && refresh) {
          const { error } = await supabase.auth.setSession({ access_token: access, refresh_token: refresh });
          if (error) throw error;
          return go(hash.get("type") === "invite");
        }
        if (tokenHash && type) {
          const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as "invite" | "magiclink" | "email" });
          if (error) throw error;
          return go(type === "invite");
        }
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
          return go(false);
        }
        // No sign-in material in the link: an existing session may still be enough.
        const { data: { user } } = await supabase.auth.getUser();
        if (user) return go(false);
        setFailed(true);
      } catch {
        setFailed(true);
      }
    })();
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-softwhite p-6">
      <div className="w-full max-w-md rounded-2xl border border-border bg-white p-8 text-center">
        {failed ? (
          <>
            <h1 className="text-xl font-semibold text-navy">This link has expired</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Sign-in links work once and for a limited time. Sign in with the email you paid with and your website will be waiting in your dashboard.
            </p>
            <Link href="/login?next=/portal" className="mt-5 inline-block rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white">Sign in</Link>
          </>
        ) : (
          <>
            <h1 className="text-xl font-semibold text-navy">Opening your dashboard…</h1>
            <p className="mt-2 text-sm text-muted-foreground">One moment while we sign you in.</p>
          </>
        )}
      </div>
    </main>
  );
}
