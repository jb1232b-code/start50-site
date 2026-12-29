"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ADDONS } from "@/lib/content/website-addons";
import type { GeneratedSite } from "@/lib/generator/site-schema";
import { isStripeOn, startStripeCheckout, confirmStripeCheckout, recordPurchase } from "./actions";

const BUILD_KEY = "start50:build";
const BASE_PRICE = 50;

type StoredBuild = { site: GeneratedSite; selected?: string[]; email?: string; skin?: string | null };

export default function WebsiteCheckoutPage() {
  const router = useRouter();
  const [build, setBuild] = useState<StoredBuild | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [placing, setPlacing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [canceled, setCanceled] = useState(false);
  const [stripeOn, setStripeOn] = useState<boolean>(false);
  const [err, setErr] = useState<string | null>(null);

  function readBuild(): StoredBuild | null {
    try {
      const raw = localStorage.getItem(BUILD_KEY);
      return raw ? (JSON.parse(raw) as StoredBuild) : null;
    } catch { return null; }
  }

  // Mount: load build, detect Stripe, and handle return from Stripe.
  useEffect(() => {
    (async () => {
      const b = readBuild();
      setBuild(b);
      if (b?.email) setEmail(b.email);
      const on = await isStripeOn().catch(() => false);
      setStripeOn(on);

      const params = new URLSearchParams(window.location.search);
      if (params.get("canceled")) {
        setCanceled(true);
        window.history.replaceState({}, "", "/checkout/website");
      }
      const paid = params.get("paid");
      if (paid && b) {
        setConfirming(true);
        const res = await confirmStripeCheckout(paid);
        if (res.ok && res.paid) {
          const rec = await recordPurchase({
            site: b.site, selected: b.selected ?? [],
            email: res.email ?? b.email ?? "", skin: b.skin ?? null,
            paymentRef: res.ref, sandbox: false,
          });
          if (rec.ok) {
            localStorage.removeItem(BUILD_KEY);
            router.push(rec.claimToken ? `/welcome/${rec.orderId}?t=${rec.claimToken}` : `/orders/${rec.orderId}?new=1`);
            return;
          }
          setErr(rec.error);
        } else {
          setErr(res.ok ? "Payment was not completed." : res.error);
        }
        setConfirming(false);
        window.history.replaceState({}, "", "/checkout/website");
      }
      setLoaded(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedAddons = useMemo(() => {
    const ids = new Set(build?.selected ?? []);
    return ADDONS.filter((a) => ids.has(a.id));
  }, [build]);

  const total = useMemo(
    () => BASE_PRICE + selectedAddons.reduce((t, a) => t + a.price, 0),
    [selectedAddons],
  );

  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());

  async function pay() {
    if (!build || !emailOk || placing) return;
    setErr(null);
    setPlacing(true);

    // Persist email so it survives the Stripe redirect round-trip.
    try {
      localStorage.setItem(BUILD_KEY, JSON.stringify({ ...build, email: email.trim() }));
    } catch { /* ignore */ }

    if (stripeOn) {
      const lines = [
        { name: `Website — ${build.site.businessName} (Instant Launch)`, amount: BASE_PRICE },
        ...selectedAddons.map((a) => ({ name: a.name, amount: a.price })),
      ];
      const res = await startStripeCheckout({ lines, email: email.trim(), origin: window.location.origin });
      if (res.ok) {
        window.location.href = res.url; // to Stripe's hosted checkout
        return;
      }
      setErr(res.error);
      setPlacing(false);
      return;
    }

    // Sandbox fallback (no Stripe configured).
    const rec = await recordPurchase({
      site: build.site, selected: build.selected ?? [],
      email: email.trim(), name: name.trim(), skin: build.skin ?? null,
      paymentRef: `sandbox_${Date.now()}`, sandbox: true,
    });
    if (rec.ok) {
      localStorage.removeItem(BUILD_KEY);
      router.push(rec.claimToken ? `/welcome/${rec.orderId}?t=${rec.claimToken}` : `/orders/${rec.orderId}?new=1`);
    } else {
      setErr(rec.error);
      setPlacing(false);
    }
  }

  if (confirming) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-100 p-6 text-center">
        <div className="size-10 animate-spin rounded-full border-4 border-neutral-300 border-t-violet" />
        <p className="mt-4 text-lg font-semibold text-navy">Confirming your payment…</p>
        <p className="mt-1 text-sm text-neutral-500">One moment — setting up your order.</p>
      </div>
    );
  }

  if (loaded && !build) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-100 p-6 text-center">
        <p className="text-lg font-semibold text-navy">No website to check out yet</p>
        <p className="mt-1 text-sm text-neutral-500">Build your site first, then come back to publish it.</p>
        <Link href="/build" className="mt-4 rounded-xl bg-gold px-6 py-3 font-bold text-navy">Build my website →</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Link href="/build" className="flex items-center gap-2">
            <img src="/img/logo.png" alt="Start50" className="h-7 w-auto" />
            <span className="font-bold text-navy">Start50</span>
          </Link>
          <Link href="/build" className="text-sm font-semibold text-neutral-500 hover:text-navy">← Back to builder</Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-bold text-navy">Review &amp; checkout</h1>
        <p className="mt-1 text-sm text-neutral-500">No account needed to pay. Right after payment you create your account, which is where you manage your site.</p>

        {canceled && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Payment canceled — your site and selections are saved. You can try again anytime.
          </div>
        )}

        <div className="mt-6 grid gap-5 md:grid-cols-[1fr_320px]">
          {/* Details */}
          <section className="space-y-4">
            <div className="rounded-2xl border bg-white p-5 shadow-sm">
              <h2 className="text-sm font-bold text-navy">Your details</h2>
              <div className="mt-3 space-y-3">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name (optional)"
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                />
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="Email address *"
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                />
                {!emailOk && email.length > 0 && (
                  <p className="text-xs text-red-600">Please enter a valid email.</p>
                )}
              </div>
            </div>

            <div className={`rounded-2xl border p-4 text-xs ${stripeOn ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-amber-200 bg-amber-50 text-amber-800"}`}>
              {stripeOn ? (
                <>
                  <strong>Secure checkout.</strong> You&apos;ll pay on Stripe&apos;s own secure page — your
                  card details never touch Start50. (Test mode: use card <code>4242 4242 4242 4242</code>,
                  any future expiry and CVC.)
                </>
              ) : (
                <>
                  <strong>Sandbox checkout.</strong> No real card is charged yet — this creates a demo
                  order so you can see the flow.
                </>
              )}
            </div>
          </section>

          {/* Summary */}
          <aside className="h-max rounded-2xl border bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold text-navy">Order summary</h2>
            <div className="mt-3 flex items-center justify-between text-sm">
              <div>
                <p className="font-semibold text-navy">Instant Launch</p>
                <p className="text-xs text-neutral-500 truncate">{build?.site.businessName}</p>
              </div>
              <span className="font-bold text-navy">${BASE_PRICE}</span>
            </div>
            {selectedAddons.length > 0 && (
              <ul className="mt-3 space-y-1.5 border-t pt-3">
                {selectedAddons.map((a) => (
                  <li key={a.id} className="flex items-center justify-between text-xs text-neutral-600">
                    <span>{a.name}</span>
                    <span className="font-semibold text-navy">${a.price}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-3 flex items-center justify-between border-t pt-3">
              <span className="text-sm font-semibold text-neutral-600">Total today</span>
              <span className="text-xl font-extrabold text-navy">${total}</span>
            </div>
            <p className="mt-1 text-[11px] text-neutral-500">USD, paid once. Includes your first year of hosting; from year two hosting is US$39 a year, which you renew yourself (never charged automatically). Your own domain is separate.</p>

            <button
              onClick={pay}
              disabled={!emailOk || placing}
              className="mt-4 w-full rounded-xl bg-gold py-3 text-base font-bold text-navy transition hover:brightness-105 disabled:opacity-40"
            >
              {placing ? "Processing…" : stripeOn ? `Pay $${total}` : `Pay $${total} (sandbox)`}
            </button>
            {err && <p className="mt-2 text-xs text-red-600">{err}</p>}
            <p className="mt-2 text-center text-[11px] text-neutral-400">
              By continuing you agree to our terms. Cancel anytime before publishing.
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}
