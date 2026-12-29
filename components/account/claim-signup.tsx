"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { createOwnerAccount } from "@/app/welcome/actions";

/** The required "create your account" step shown right after a guest purchase. */
export function ClaimSignup({ orderId, token, email, claimPath }: { orderId: string; token: string; email: string; claimPath: string }) {
  const supabase = createClient();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [exists, setExists] = useState(false);
  const loginHref = `/login?next=${encodeURIComponent(claimPath)}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setMsg(null);
    if (password.length < 10) return setMsg("Use at least 10 characters.");
    setBusy(true);
    const res = await createOwnerAccount({ orderId, token, password });
    if (!res.ok) {
      setBusy(false);
      setExists(res.code === "exists" || res.code === "claimed");
      return setMsg(res.message);
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setBusy(false); return setMsg(error.message); }
    window.location.assign(claimPath);
  }

  async function google() {
    setMsg(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(claimPath)}` },
    });
    if (error) setMsg(error.message);
  }

  return (
    <div className="rounded-2xl border border-border bg-white p-6">
      <h2 className="text-lg font-semibold text-navy">Create your account to manage your website</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        This is where you edit your site, add features and find your orders. It takes a few seconds.
      </p>

      <form onSubmit={submit} className="mt-5 space-y-3">
        <label className="block">
          <span className="text-xs font-semibold text-navy">Email</span>
          <input value={email} readOnly className="mt-1 w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-600" />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-navy">Choose a password</span>
          <input
            type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 10 characters"
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </label>
        {msg && <p className="text-sm text-red-600">{msg}</p>}
        {exists && <a href={loginHref} className="inline-block text-sm font-semibold text-violet hover:underline">Sign in instead →</a>}
        <button type="submit" disabled={busy} className="w-full rounded-xl bg-gold py-3 text-base font-bold text-navy transition hover:brightness-105 disabled:opacity-60">
          {busy ? "Creating your account…" : "Create account and open my dashboard"}
        </button>
      </form>

      <div className="my-4 flex items-center gap-3 text-xs text-neutral-400">
        <span className="h-px flex-1 bg-neutral-200" /> or <span className="h-px flex-1 bg-neutral-200" />
      </div>
      <button type="button" onClick={google} className="w-full rounded-xl border border-neutral-300 py-2.5 text-sm font-semibold text-navy hover:bg-neutral-50">
        Continue with Google
      </button>
      <p className="mt-3 text-center text-xs text-neutral-500">
        Already have a Start50 account? <a href={loginHref} className="font-semibold text-violet hover:underline">Sign in</a> and this website is added to it.
      </p>
    </div>
  );
}
