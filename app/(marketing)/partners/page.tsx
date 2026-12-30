import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Percent, Layers, Gauge, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeading } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";

export const metadata: Metadata = {
  title: "Partner programme",
  description:
    "The Start50 partner programme is coming soon. Agencies, freelancers and resellers can register interest today.",
};

const benefits = [
  { icon: Percent, title: "Wholesale-style pricing", body: "Planned: partner pricing on fast, repeatable websites you can resell." },
  { icon: Layers, title: "Expand your offering", body: "Deliver small websites today. Stores, SEO and more are coming soon." },
  { icon: Gauge, title: "Scale on demand", body: "Take on overflow and small jobs profitably, whenever they land." },
];

const who = [
  "Freelancers who want to say yes to more work",
  "Agencies with overflow or delivery gaps",
  "Consultants who need a production engine",
  "Resellers building a digital-services line",
];

export default function PartnersPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="container relative py-16 md:py-20">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12.5px] font-semibold text-white/80">
              <span className="size-1.5 rounded-full bg-gold" /> Partner programme · Coming soon
            </span>
            <h1 className="mt-5 text-balance text-4xl text-white md:text-6xl">
              Deliver more for clients, <span className="text-gradient-brand">at wholesale speed.</span>
            </h1>
            <p className="mt-4 text-lg text-white/75">
              The partner programme is not open yet. You can already build client websites at $50
              each; register your interest and we will tell you when partner terms are ready.
            </p>
            <div className="mt-7">
              <Button asChild size="lg">
                <Link href="/contact">Become a partner <ArrowRight className="size-5" /></Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="rule-brand" />
      </section>

      <Section tone="light">
        <SectionHeading title="Why partner with Start50" />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {benefits.map((b) => (
            <div key={b.title} className="rounded-2xl border border-border bg-white p-6">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-gradient-soft text-white">
                <b.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-lg text-navy">{b.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{b.body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="soft">
        <div className="mx-auto grid max-w-4xl items-center gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-2xl text-navy md:text-3xl">Who it&apos;s for</h2>
            <ul className="mt-5 space-y-3">
              {who.map((w) => (
                <li key={w} className="flex items-start gap-3 text-[15px] text-navy">
                  <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-violet/10 text-violet">
                    <Check className="size-4" />
                  </span>
                  {w}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-border bg-white p-7">
            <h3 className="text-lg text-navy">Interested?</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              The partner programme is coming soon. Tell us about your business and what you&apos;d
              like to resell, and we&apos;ll be in touch when it opens.
            </p>
            <Button asChild className="mt-5 w-full" size="lg">
              <Link href="/contact">Register your interest</Link>
            </Button>
          </div>
        </div>
      </Section>

      <CtaBand
        title={<>Ready to grow together?</>}
        subtitle="The partner programme is coming soon. Build a client website today."
        primaryHref="/contact"
        primaryLabel="Become a partner"
        secondaryHref="/pricing"
        secondaryLabel="See pricing"
      />
    </>
  );
}
