import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getClaimInfo } from "@/lib/db/records";
import { claimPath } from "@/lib/site-origin";
import { ClaimSignup } from "@/components/account/claim-signup";

export const metadata: Metadata = { title: "Your website is live — Start50", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/**
 * The step every guest buyer lands on straight after payment: the site is live, and an
 * account is now required to manage it. Reached with the order's one-time token.
 */
export default async function WelcomePage({
  params, searchParams,
}: {
  params: Promise<{ orderId: string }>;
  searchParams: Promise<{ t?: string; problem?: string }>;
}) {
  const { orderId } = await params;
  const { t: token = "", problem } = await searchParams;
  const info = await getClaimInfo(orderId, token);
  const path = claimPath(orderId, token);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  // Already signed in with a valid link → finish the claim without asking anything.
  if (info.valid && !info.ownerId && user) redirect(path);
  if (info.valid && info.ownerId && user && user.id === info.ownerId) redirect("/portal");

  return (
    <section className="min-h-screen bg-softwhite py-10 md:py-14">
      <div className="container mx-auto max-w-xl">
        <Link href="/" className="mb-6 flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/logo.png" alt="Start50" className="h-8 w-auto" />
          <span className="text-lg font-bold text-navy">Start50</span>
        </Link>

        {info.valid && info.publicSlug && (
          <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">🎉 {info.businessName ?? "Your website"} is live</p>
            <a href={`/s/${info.publicSlug}`} target="_blank" rel="noopener" className="mt-2 inline-block break-all text-lg font-bold text-emerald-800 underline underline-offset-4">
              start50.co/s/{info.publicSlug}
            </a>
            <p className="mt-2 text-sm text-emerald-700">Payment received. Your site is online now.</p>
          </div>
        )}

        {problem === "taken" && (
          <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            This website is already attached to a different account. Sign in with that account, or contact us if this looks wrong.
          </div>
        )}

        {info.valid && !info.ownerId && info.email ? (
          <ClaimSignup orderId={orderId} token={token} email={info.email} claimPath={path} />
        ) : info.valid && info.ownerId ? (
          <div className="rounded-2xl border border-border bg-white p-6 text-center">
            <h2 className="text-lg font-semibold text-navy">This website already has an account</h2>
            <p className="mt-1 text-sm text-muted-foreground">Sign in to manage it.</p>
            <Link href="/login?next=/portal" className="mt-4 inline-block rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white">Sign in</Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-white p-6 text-center">
            <h2 className="text-lg font-semibold text-navy">This link is not valid</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Use the link shown after payment or the one we emailed you. If you already created your account, sign in.
            </p>
            <Link href="/login?next=/portal" className="mt-4 inline-block rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white">Sign in</Link>
          </div>
        )}
      </div>
    </section>
  );
}
