import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Percent, Layers, Gauge, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeading } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";

export const metadata: Metadata = {
  title: "Partner programme",
  description:
    "Partner with Start50. Agencies, freelancers and resellers can deliver more for clients with fast, affordable digital services.",
};

const benefits = [
  { icon: Percent, title: "Wholesale-style pricing", body: "Keep healthy margins on fast, repeatable deliverables you can resell." },
  { icon: Layers, title: "Expand your offering", body: "Add websites, stores, SEO and more without hiring for every skill." },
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
              <span className="size-1.5 rounded-full bg-gold" /> Partner programme
            </span>
            <h1 className="mt-5 text-balance text-4xl text-white md:text-6xl">
              Deliver more for clients, <span className="text-gradient-brand">at wholesale speed.</span>
            </h1>
            <p className="mt-4 text-lg text-white/75">
              Use Start50 as your production engine for websites and digital services — and grow your
              business without growing your headcount.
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
              The partner programme is rolling out now. Tell us about your business and what you&apos;d
              like to resell, and we&apos;ll be in touch with details.
            </p>
            <Button asChild className="mt-5 w-full" size="lg">
              <Link href="/contact">Register your interest</Link>
            </Button>
          </div>
        </div>
      </Section>

      <CtaBand
        title={<>Ready to grow together?</>}
        subtitle="Join the Start50 partner programme and deliver more, faster."
        primaryHref="/contact"
        primaryLabel="Become a partner"
        secondaryHref="/pricing"
        secondaryLabel="See pricing"
      />
    </>
  );
}
