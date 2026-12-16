import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  PenLine,
  SlidersHorizontal,
  CreditCard,
  Rocket,
  Clock,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeading } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { faqs } from "@/lib/content/faqs";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "From idea to live in about 30 minutes. See exactly how Start50 builds and publishes your website — and when the 30-minute clock starts.",
};

const steps = [
  {
    icon: PenLine,
    n: "01",
    t: "Describe your idea",
    d: "Tell us what your business does — or pick a template. No account needed. Your description pre-fills the builder so you're never starting from a blank page.",
  },
  {
    icon: SlidersHorizontal,
    n: "02",
    t: "Choose your package",
    d: "Pick the $50 Starter or a larger package, and add only what you need. You'll see the full scope, the price, and any renewal costs before anything is charged.",
  },
  {
    icon: CreditCard,
    n: "03",
    t: "Check out as a guest",
    d: "Pay securely — no mandatory sign-up. Creating an account afterwards is optional and lets you manage your site and future orders in one place.",
  },
  {
    icon: Rocket,
    n: "04",
    t: "Go live",
    d: "Your website is built and published on a free Start50 subdomain, typically within 30 minutes. Connect a custom domain whenever you're ready.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="container relative py-16 text-center md:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12.5px] font-semibold text-white/80">
            <Clock className="size-3.5 text-gold" /> Idea to live in ~30 minutes
          </span>
          <h1 className="mx-auto mt-5 max-w-2xl text-balance text-4xl text-white md:text-6xl">
            How <span className="text-gradient-brand">Start50</span> works
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/75">
            No builders to learn, no agency to chase. Four simple steps from your idea to a live,
            professional website.
          </p>
        </div>
        <div className="rule-brand" />
      </section>

      {/* Steps */}
      <Section tone="light">
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
          {steps.map((s) => (
            <div key={s.n} className="flex gap-5 rounded-2xl border border-border bg-white p-6">
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-gradient-soft text-white">
                <s.icon className="size-6" />
              </span>
              <div>
                <span className="font-display text-sm font-extrabold text-violet">{s.n}</span>
                <h3 className="text-lg text-navy">{s.t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* The 30-minute clock */}
      <Section tone="soft">
        <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-white p-8 md:p-10">
          <span className="inline-flex size-12 items-center justify-center rounded-xl bg-navy text-gold">
            <Clock className="size-6" />
          </span>
          <h2 className="mt-5 text-2xl text-navy md:text-3xl">When does the 30-minute clock start?</h2>
          <p className="mt-3 text-muted-foreground">
            We want the “~30 minutes” to mean something, so here&apos;s exactly how it works:
          </p>
          <ul className="mt-5 space-y-3 text-[15px] text-navy">
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-violet" />
              The clock starts once you&apos;ve <strong className="font-semibold">submitted the required business details</strong> and your <strong className="font-semibold">payment has cleared</strong>.
            </li>
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-violet" />
              Most <strong className="font-semibold">Starter websites</strong> are built and published within that window.
            </li>
            <li className="flex items-start gap-3">
              <RefreshCw className="mt-0.5 size-5 shrink-0 text-violet" />
              Larger builds (bigger stores, custom apps) take longer — the estimated timeline is always shown before you buy.
            </li>
          </ul>
          <p className="mt-5 rounded-xl bg-softwhite p-4 text-sm text-muted-foreground">
            In short: the more complete your inputs, the faster you&apos;re live. We never start a
            countdown you haven&apos;t seen.
          </p>
        </div>
      </Section>

      {/* Eligibility / what's included */}
      <Section tone="light">
        <SectionHeading
          eyebrow="The $50 Starter"
          title="What's included — and what to expect"
          lead="A clear, honest scope so there are no surprises."
        />
        <div className="mx-auto mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-white p-6">
            <h3 className="font-semibold text-navy">Included for $50</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-navy">
              {[
                "A professional multi-page website",
                "Mobile-first, fast, SEO-ready build",
                "A free Start50 subdomain to go live",
                "Your content and branding applied",
                "The ability to edit and grow later",
              ].map((i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1 size-1.5 shrink-0 rounded-full bg-violet" /> {i}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-white p-6">
            <h3 className="font-semibold text-navy">Optional upgrades</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              {[
                "Your own custom domain (price + renewal shown first)",
                "Business email on your domain",
                "Extra pages, copywriting and branding",
                "SEO, content and growth services",
                "Online store, bookings or a web app",
              ].map((i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1 size-1.5 shrink-0 rounded-full bg-muted-foreground/40" /> {i}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-8 text-center">
          <Button asChild size="lg">
            <Link href="/start">Start for $50 <ArrowRight className="size-5" /></Link>
          </Button>
        </div>
      </Section>

      {/* FAQ */}
      <Section tone="soft">
        <SectionHeading title="Common questions" />
        <div className="mx-auto mt-8 max-w-3xl">
          <FaqAccordion items={faqs} />
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
