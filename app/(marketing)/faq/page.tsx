import type { Metadata } from "next";
import { Section, SectionHeading } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { allFaqs, faqGroups } from "@/lib/content/faqs";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers to common questions about Start50: what is included for $50, your own domain name, hosting, editing, refunds and support.",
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
          <nav aria-label="FAQ subjects" className="flex flex-wrap justify-center gap-2">
            {faqGroups.map((g) => (
              <a key={g.id} href={`#${g.id}`} className="rounded-full border border-border bg-white px-3.5 py-1.5 text-sm font-semibold text-navy transition-colors hover:border-violet hover:text-violet">
                {g.title}
              </a>
            ))}
          </nav>
          {faqGroups.map((g) => (
            <section key={g.id} id={g.id} className="mt-12 scroll-mt-28">
              <h2 className="text-2xl text-navy">{g.title}</h2>
              <div className="mt-3">
                <FaqAccordion items={g.items} />
              </div>
            </section>
          ))}
        </div>
      </Section>

      {/* The same questions and answers, in the form search engines read. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: allFaqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          }).replace(/</g, "\\u003c"),
        }}
      />

      <CtaBand
        title={<>Still have a question? <span className="text-gradient-brand">Ask the help assistant.</span></>}
        subtitle="It is the Help button at the bottom right of every page, and it answers at once."
        secondaryHref="/help"
        secondaryLabel="Help centre"
      />
    </>
  );
}
