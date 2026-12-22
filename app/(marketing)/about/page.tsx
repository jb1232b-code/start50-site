import type { Metadata } from "next";
import { Target, Sparkles, Scale, Layers } from "lucide-react";
import { Section, SectionHeading } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";

export const metadata: Metadata = {
  title: "About",
  description:
    "Start50 is a modern AI company making it radically cheaper and faster to start and run a business. Our mission, principles and the way we work.",
};

const principles = [
  { icon: Sparkles, title: "AI does the work", body: "Modern AI builds, writes, designs and configures — so a founder gets a professional result without hiring a team or learning tools." },
  { icon: Layers, title: "Aggregated, wholesale value", body: "We bring together the services a business needs and negotiate at scale, then pass the savings on. Real value, not agency mark-ups." },
  { icon: Scale, title: "Honest by default", body: "Clear scope, prices and renewals shown up front. No fake reviews, no invented stats, no hidden fees — and we say plainly what's live versus coming soon." },
  { icon: Target, title: "Built to grow with you", body: "Start with a $50 website, then add branding, company setup, a store, SEO or an app from the same platform as you scale." },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="container relative py-16 md:py-20">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12.5px] font-semibold text-white/80">
              <span className="size-1.5 rounded-full bg-gold" /> Our mission
            </span>
            <h1 className="mt-5 text-balance text-4xl text-white md:text-6xl">
              Make starting a business <span className="text-gradient-brand">something anyone can do.</span>
            </h1>
            <p className="mt-4 text-lg text-white/75">
              Starting and running a business has always favoured people with money, contacts and time.
              Start50 uses AI and wholesale-priced services to hand the same advantages to everyone else —
              the SMB, the student, the parent, the person with a plan and a weekend.
            </p>
          </div>
        </div>
        <div className="rule-brand" />
      </section>

      {/* Story */}
      <Section tone="light">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-2xl text-navy md:text-3xl">Why Start50 exists</h2>
          <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-muted-foreground">
            <p>
              The traditional way to start a business means a different vendor for every step: an agency
              for the website, a firm for the company registration, a consultant for IT, a designer for
              the brand. Each one is slow, expensive, and sold separately — so most people either
              overpay or never start at all.
            </p>
            <p>
              Start50 is a modern AI company built to replace that. We&apos;re not a hosting company and
              we&apos;re not a DIY website builder. We&apos;re a marketplace aggregator: we assemble the
              services a business actually needs, let AI do the heavy lifting, and deliver the result
              done-for-you at wholesale prices.
            </p>
            <p>
              It starts with the thing everyone needs first — a professional website, built in about 30
              minutes for $50. That&apos;s the front door. Behind it, the same platform grows with you:
              branding, company setup, a store, SEO, content, automation and more, all in one place,
              all priced for a founder rather than an enterprise budget.
            </p>
            <p>
              The goal is simple: make setting up and running a business fast, affordable and
              genuinely accessible — so a good idea is never stopped by the cost of getting started.
            </p>
          </div>
        </div>
      </Section>

      {/* Principles */}
      <Section tone="soft">
        <SectionHeading title="What we stand for" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {principles.map((p) => (
            <div key={p.title} className="flex gap-4 rounded-2xl border border-border bg-white p-6">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-gradient-soft text-white">
                <p.icon className="size-5" />
              </span>
              <div>
                <h3 className="text-lg text-navy">{p.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{p.body}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Transparency note */}
      <Section tone="light" className="py-14 md:py-16">
        <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-softwhite p-6 text-sm text-muted-foreground">
          <p>
            <strong className="font-semibold text-navy">A note on honesty:</strong> Start50 is an
            independently run, early-stage AI company. The website builder and core services are live to
            use today; others — like full company registration — are marked &ldquo;coming soon&rdquo; while we roll
            them out with partners. We only show pricing, scope and timelines we stand behind, and we
            never publish invented customer numbers, testimonials or badges.
          </p>
        </div>
      </Section>

      <CtaBand
        title={<>Have an idea? <span className="text-gradient-brand">Let&apos;s launch it.</span></>}
        secondaryHref="/contact"
        secondaryLabel="Talk to us"
      />
    </>
  );
}
