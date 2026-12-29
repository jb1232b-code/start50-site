import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeading } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { packages, addOns } from "@/lib/content/pricing";
import { faqs } from "@/lib/content/faqs";
import { formatUSD } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple, one-time pricing. Launch a professional website from $50, then scale with Business and Growth packages. Clear scope and renewals shown before you pay.",
};

export default function PricingPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="container relative py-16 text-center md:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12.5px] font-semibold text-white/80">
            <span className="size-1.5 rounded-full bg-gold" /> Simple, honest pricing
          </span>
          <h1 className="mx-auto mt-5 max-w-2xl text-balance text-4xl text-white md:text-6xl">
            Start at <span className="text-gradient-brand">$50</span>. Scale when you&apos;re ready.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/75">
            One-time prices with a clear scope, with your first year of hosting included. From year
            two, hosting is US$39 a year. Add-ons and renewals are always shown before you pay.
          </p>
        </div>
        <div className="rule-brand" />
      </section>

      {/* Packages */}
      <Section tone="light">
        <div className="grid gap-6 md:grid-cols-3">
          {packages.map((p) => (
            <div
              key={p.slug}
              className={`relative flex flex-col rounded-3xl border bg-white p-7 ${
                p.highlight ? "border-violet shadow-xl shadow-violet/10" : "border-border"
              }`}
            >
              {p.highlight && (
                <span className="absolute -top-3 left-7 rounded-full bg-violet px-3 py-0.5 text-[11px] font-bold text-white">
                  Most popular
                </span>
              )}
              <h2 className="text-xl text-navy">{p.name}</h2>
              <p className="mt-3 font-display text-5xl font-extrabold text-navy">
                {formatUSD(p.price)}
              </p>
              <p className="text-sm font-medium text-muted-foreground">{p.cadence}</p>
              <p className="mt-3 text-sm text-muted-foreground">{p.tagline}</p>
              <Button asChild className="mt-6 w-full" size="lg" variant={p.highlight ? "default" : "outline"}>
                <Link href="/start">{p.cta}</Link>
              </Button>
              <ul className="mt-7 space-y-3">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-navy">
                    <Check className="mt-0.5 size-4 shrink-0 text-violet" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          All packages are paid once; hosting is US$39 a year from the second year. Not sure which fits?{" "}
          <Link href="/start" className="font-semibold text-violet hover:underline">
            Describe your idea
          </Link>{" "}
          and we&apos;ll recommend one.
        </p>
      </Section>

      {/* Add-ons */}
      <Section tone="soft">
        <SectionHeading
          eyebrow="Add-ons"
          title="Add what you need, when you need it"
          lead="Every add-on shows its price — and any renewal cost — before you buy. Nothing recurring is charged without you seeing it first."
        />
        <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {addOns.map((a) => (
            <div key={a.name} className="rounded-2xl border border-border bg-white p-5">
              <span className="inline-flex size-9 items-center justify-center rounded-lg bg-violet/10 text-violet">
                <Plus className="size-4" />
              </span>
              <h3 className="mt-3 font-semibold text-navy">{a.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{a.note}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* FAQ */}
      <Section tone="light">
        <SectionHeading title="Pricing questions" />
        <div className="mx-auto mt-8 max-w-3xl">
          <FaqAccordion items={faqs} />
        </div>
      </Section>

      <CtaBand
        title={<>Pick a package or <span className="text-gradient-brand">start from $50.</span></>}
        subtitle="No account needed to start. Clear scope before you pay."
        secondaryHref="/how-it-works"
        secondaryLabel="How it works"
      />
    </>
  );
}
