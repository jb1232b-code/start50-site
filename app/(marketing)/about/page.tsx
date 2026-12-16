import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Target, Zap, HeartHandshake, Scale } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeading } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";

export const metadata: Metadata = {
  title: "About",
  description:
    "Start50 exists to make launching a digital business genuinely affordable and fast. Our mission, principles and the way we work.",
};

const principles = [
  { icon: Zap, title: "Speed over ceremony", body: "Being live and learning beats waiting for perfect. We get you online fast, then help you improve." },
  { icon: Scale, title: "Honest by default", body: "Clear scope, prices and renewals shown up front. No fake reviews, no invented stats, no hidden fees." },
  { icon: HeartHandshake, title: "Done for you", body: "You shouldn't need to learn a website builder to run a business. We handle the build so you can run the business." },
  { icon: Target, title: "Built to grow with you", body: "Start with a $50 site, then add a store, SEO, content or an app from the same place as you scale." },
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
              Make getting online <span className="text-gradient-brand">affordable and fast.</span>
            </h1>
            <p className="mt-4 text-lg text-white/75">
              Too many good ideas never launch because a decent website feels too expensive, too slow,
              or too technical. Start50 exists to remove that barrier.
            </p>
          </div>
        </div>
        <div className="rule-brand" />
      </section>

      {/* Story */}
      <Section tone="light">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-2xl text-navy md:text-3xl">Why Start50</h2>
          <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-muted-foreground">
            <p>
              The web is full of two options for a new business: pay an agency thousands of dollars and
              wait weeks, or wrestle a DIY builder yourself for hours and hope the result looks
              credible. Neither is a great fit when you just want to get your idea in front of real
              customers.
            </p>
            <p>
              Start50 is a third option. Describe your business, choose a package starting at $50, and
              get a professional, mobile-first website built for you — typically live in about 30
              minutes. It&apos;s the convenience of done-for-you with a price and speed that make sense
              for founders, freelancers and small businesses.
            </p>
            <p>
              And it doesn&apos;t stop at a website. As you grow, the same marketplace lets you add a
              store, SEO, content, design, automation or a web app — so your digital presence can scale
              with your business instead of being rebuilt from scratch.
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
            independently operated digital-services venture. We only show pricing, scope and timelines
            we intend to stand behind, and we don&apos;t publish invented customer numbers, testimonials
            or badges. This platform is currently in active development and is not yet processing live
            customer orders.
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
