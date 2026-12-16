import type { Metadata } from "next";
import { Suspense } from "react";
import {
  Check,
  Clock,
  BadgeDollarSign,
  ShieldCheck,
  Star,
} from "lucide-react";
import { LandingCta } from "@/components/marketing/landing-cta";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { getCampaign, campaigns } from "@/lib/content/campaigns";
import { faqs } from "@/lib/content/faqs";

export function generateStaticParams() {
  return Object.keys(campaigns).map((campaign) => ({ campaign }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ campaign: string }>;
}): Promise<Metadata> {
  const { campaign } = await params;
  const c = getCampaign(campaign);
  return {
    title: `${c.headline} ${c.highlight}`,
    description: c.sub,
    // Ad landing pages shouldn't compete with the main site in search.
    robots: { index: false, follow: true },
  };
}

const trust = [
  { icon: BadgeDollarSign, label: "From $50, one-time" },
  { icon: Clock, label: "Live in ~30 min" },
  { icon: ShieldCheck, label: "Clear scope first" },
];

export default async function LandingPage({
  params,
}: {
  params: Promise<{ campaign: string }>;
}) {
  const { campaign } = await params;
  const c = getCampaign(campaign);

  return (
    <>
      {/* Hero / offer */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="pointer-events-none absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-brand-gradient-soft opacity-30 blur-3xl" aria-hidden />

        <div className="container relative flex min-h-[88vh] flex-col justify-center py-24 md:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12.5px] font-semibold text-white/80">
              <span className="size-1.5 rounded-full bg-gold" /> From Idea to Income, Faster.
            </span>
            <h1 className="mt-5 text-balance text-5xl leading-[1.05] text-white md:text-7xl">
              {c.headline} <span className="text-gradient-brand">{c.highlight}</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/80">{c.sub}</p>

            <div className="mt-7">
              <Suspense fallback={<div className="h-14 w-full max-w-xl rounded-full bg-white/10" />}>
                <LandingCta campaign={campaign} label={c.ctaLabel} />
              </Suspense>
              <p className="mt-2 pl-2 text-[12.5px] text-white/60">{c.priceNote}</p>
            </div>

            <ul className="mt-8 grid max-w-xl gap-2.5 sm:grid-cols-2">
              {c.bullets.map((b) => (
                <li key={b} className="flex items-center gap-2 text-sm text-white/85">
                  <Check className="size-4 shrink-0 text-gold" /> {b}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/70">
              {trust.map((t) => (
                <span key={t.label} className="inline-flex items-center gap-2">
                  <t.icon className="size-4 text-gold" /> {t.label}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="rule-brand" />
      </section>

      {/* Reassurance strip */}
      <section className="bg-white py-14">
        <div className="container">
          <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
            {[
              { icon: BadgeDollarSign, t: "Honest pricing", d: "One-time prices with any renewals shown before you pay." },
              { icon: Clock, t: "Fast delivery", d: "Starter sites are typically live in about 30 minutes." },
              { icon: Star, t: "Done for you", d: "No builders to learn — describe your idea and we build it." },
            ].map((i) => (
              <div key={i.t} className="rounded-2xl border border-border bg-white p-6 text-center">
                <span className="mx-auto inline-flex size-11 items-center justify-center rounded-xl bg-brand-gradient-soft text-white">
                  <i.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-lg text-navy">{i.t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{i.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mini FAQ */}
      <section className="bg-softwhite py-14">
        <div className="container">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-center text-2xl text-navy md:text-3xl">Good to know</h2>
            <div className="mt-6">
              <FaqAccordion items={faqs.slice(0, 4)} />
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden bg-navy py-16 text-center text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial opacity-80" aria-hidden />
        <div className="container relative flex flex-col items-center">
          <h2 className="max-w-xl text-3xl text-white md:text-4xl">
            Ready? <span className="text-gradient-brand">{c.highlight}</span>
          </h2>
          <p className="mt-3 max-w-md text-white/70">No account needed to start. Clear scope before you pay.</p>
          <div className="mt-7">
            <Suspense fallback={<div className="h-14 w-full max-w-xl rounded-full bg-white/10" />}>
              <LandingCta campaign={campaign} label={c.ctaLabel} />
            </Suspense>
          </div>
        </div>
        <div className="rule-brand" />
      </section>
    </>
  );
}
