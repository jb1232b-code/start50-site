import type { Metadata } from "next";
import { Section, SectionHeading } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { faqs } from "@/lib/content/faqs";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers to common questions about Start50 — what's included for $50, delivery times, domains, editing, refunds and more.",
};

export default function FaqPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="container relative py-14 text-center md:py-16">
          <h1 className="text-balance text-4xl text-white md:text-5xl">
            Frequently asked <span className="text-gradient-brand">questions</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-white/75">
            Everything you need to know before you start. Can&apos;t find it? Just ask.
          </p>
        </div>
        <div className="rule-brand" />
      </section>

      <Section tone="light">
        <div className="mx-auto max-w-3xl">
          <FaqAccordion items={faqs} />
        </div>
      </Section>

      <CtaBand
        title={<>Still have a question? <span className="text-gradient-brand">Ask the help assistant.</span></>}
        subtitle="It is the Help button at the bottom right of every page, and it answers at once."
        secondaryHref="/help"
        secondaryLabel="Help centre"
      />
    </>
  );
}
