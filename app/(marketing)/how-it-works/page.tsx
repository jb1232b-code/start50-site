import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, ShieldCheck, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeading } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { faqs } from "@/lib/content/faqs";
import { StackSteps } from "@/components/marketing/home-sections";
import { TEMPLATES, templateThumb } from "@/lib/catalog/templates";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "Describe your business, see your finished website within five minutes, change it by chat, and pay $50 only when you like it. Here is each step.",
};

/** A real template preview for the "See your website" step. */
const SHOT = (() => {
  const pick = TEMPLATES.find((t) => t.industry === "home-bakery") ?? TEMPLATES[0];
  return pick ? templateThumb(pick.id) : "";
})();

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
            No builders to learn, no agency to chase. Five simple steps from your idea to a live,
            professional website.
          </p>
        </div>
        <div className="rule-brand" />
      </section>

      {/* Steps: cards that stack as the page scrolls */}
      <StackSteps shot={SHOT} heading={false} />

      {/* The 30-minute clock */}
      <Section tone="soft">
        <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-white p-8 md:p-10">
          <span className="inline-flex size-12 items-center justify-center rounded-xl bg-navy text-gold">
            <Clock className="size-6" />
          </span>
          <h2 className="mt-5 text-2xl text-navy md:text-3xl">How long does it really take?</h2>
          <p className="mt-3 text-muted-foreground">
            “About 30 minutes” is the whole journey, from your first sentence to a live website, including your own changes. Here is where the time goes:
          </p>
          <ul className="mt-5 space-y-3 text-[15px] text-navy">
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-violet" />
              <strong className="font-semibold">Building your website takes five minutes or less.</strong> You see it before you pay anything.
            </li>
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-violet" />
              <strong className="font-semibold">Changing it is up to you.</strong> Most people spend a few minutes adjusting words, colours and photos by chat.
            </li>
            <li className="flex items-start gap-3">
              <RefreshCw className="mt-0.5 size-5 shrink-0 text-violet" />
              <strong className="font-semibold">Going live is immediate.</strong> Your website is published the moment your payment clears.
            </li>
          </ul>
          <p className="mt-5 rounded-xl bg-softwhite p-4 text-sm text-muted-foreground">
            In short: you can be live in well under half an hour, and you never pay before you have seen your website.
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
                "A professional website, up to 5 pages",
                "Mobile-first, fast, SEO-ready build",
                "A Start50 web address to go live",
                "A secure connection (HTTPS), set up for you",
                "Online for customers anywhere in the world",
                "Your first year of hosting",
                "A contact form, with messages in your dashboard",
                "10 free edits by chat every day",
              ].map((i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1 size-1.5 shrink-0 rounded-full bg-violet" /> {i}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-white p-6">
            <h3 className="font-semibold text-navy">Optional, from your dashboard</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              {[
                "Hosting from year two: US$39 a year",
                "50 extra AI edits: US$10",
                "Premium photo upgrade: US$19",
                "Additional page: US$5",
                "Your own domain: yearly price shown before you pay",
                "Coming soon: business email",
                "By request: blog posts and SEO",
                "Coming soon: stores, branding and business setup",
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
            <Link href="/build">Start for $50 <ArrowRight className="size-5" /></Link>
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
