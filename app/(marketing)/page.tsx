import Link from "next/link";
import { ArrowRight, Clock, BadgeDollarSign, ShieldCheck } from "lucide-react";
import { IdeaInput } from "@/components/marketing/idea-input";
import { TwoWays } from "@/components/marketing/two-ways";
import { Showcase } from "@/components/marketing/showcase";

/** Real template previews for the closing wall: many kinds of business, many looks. */
const WALL: string[] = (() => {
  const kinds = ["restaurant", "photographer", "yoga-studio", "cafe", "florist", "personal-trainer", "salon", "bakery", "tuition-centre", "cleaning-service", "home-bakery", "personal-brand"];
  const out: string[] = [];
  for (let round = 0; round < 2; round++) {
    kinds.forEach((industry, n) => {
      const all = TEMPLATES.filter((t) => t.industry === industry);
      const pick = all[(n * 5 + round * 7) % Math.max(all.length, 1)];
      if (pick) out.push(templateThumb(pick.id));
    });
  }
  return [...new Set(out)];
})();
import { HeroDemo, type HeroDemoItem } from "@/components/marketing/hero-demo";
import { ClosingWall } from "@/components/marketing/closing-wall";
import { OfferStage, JourneyCards, CompareFan, PricingGlass } from "@/components/marketing/home-sections";
import { Reveal } from "@/components/marketing/motion";
import { TEMPLATES, templateThumb } from "@/lib/catalog/templates";

/** Two real templates that float behind the price card; each opens its template. */
const OFFER_SITES = ["florist", "cafe"].flatMap((industry) => {
  const pick = TEMPLATES.filter((t) => t.industry === industry)[3] ?? TEMPLATES.find((t) => t.industry === industry);
  return pick ? [{ src: templateThumb(pick.id), href: `/t/${pick.id}`, label: pick.industryLabel }] : [];
});

/** The animated hero demo: one sentence in, a real Start50 website out. */
const HERO_DEMOS: HeroDemoItem[] = ([
  ["Home bakery", "A home bakery in Singapore making custom celebration cakes, delivered island-wide.", "home-bakery", "poster"],
  ["Hair salon", "A neighbourhood hair salon for cuts and colour, with online booking and late hours.", "salon", "halves"],
  ["Florist", "A florist making seasonal bouquets and wedding flowers, with same-day delivery.", "florist", "colorblock"],
  ["Tuition centre", "A small tuition centre teaching maths and science in groups of six.", "tuition-centre", "arch"],
] as const).flatMap(([kind, text, industry, hero]) => {
  const all = TEMPLATES.filter((t) => t.industry === industry);
  const pick = all.find((t) => (t.hero ?? "").includes(hero)) ?? all[0];
  return pick ? [{ kind, text, image: templateThumb(pick.id) }] : [];
});
import { Section, SectionHeading } from "@/components/marketing/section";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { faqs } from "@/lib/content/faqs";

export default function HomePage() {
  return (
    <>
      {/* ---------- 1 · HERO ---------- */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="pointer-events-none absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-brand-gradient-soft opacity-30 blur-3xl" aria-hidden />

        <div className="container relative grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12.5px] font-semibold text-white/80">
              <span className="size-1.5 rounded-full bg-gold" /> The modern, AI-powered way to start a business
            </span>
            <h1 className="mt-5 text-balance text-5xl leading-[1.04] text-white md:text-6xl xl:text-7xl">
              A website that wins
              <br />
              <span className="text-gradient-brand">customers. $50.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-white/75">
              Describe your business in one sentence. See your finished website in minutes. Pay only when you love it.
            </p>

            <div className="mt-7">
              <IdeaInput />
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/70">
              <span className="inline-flex items-center gap-2"><BadgeDollarSign className="size-4 text-gold" /> From $50, one-time</span>
              <span className="inline-flex items-center gap-2"><Clock className="size-4 text-gold" /> Live in ~30 min</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-gold" /> No agency. No DIY. No lock-in.</span>
            </div>
          </div>
          <HeroDemo items={HERO_DEMOS} />
        </div>
        <div className="rule-brand" />
      </section>

      {/* ---------- 1b · TWO WAYS TO START ---------- */}
      <Section tone="light" className="py-14 md:py-16">
        <Reveal><TwoWays /></Reveal>
      </Section>

      {/* ---------- 1c · OUR WORK ---------- */}
      <Section tone="soft" className="py-14 md:py-16">
        <Reveal><Showcase /></Reveal>
      </Section>

      {/* ---------- 3–9 · the offer, what is next, how it compares, pricing ---------- */}
      <OfferStage sites={OFFER_SITES} />
      <JourneyCards />
      <CompareFan />
      <PricingGlass />

      {/* ---------- 11 · FAQ ---------- */}
      <Section tone="light">
        <SectionHeading title="Questions, answered" />
        <div className="mx-auto mt-8 max-w-3xl">
          <FaqAccordion items={faqs.slice(0, 5)} />
          <div className="mt-6 text-center">
            <Link href="/faq" className="inline-flex items-center gap-1 text-sm font-semibold text-violet hover:underline">
              See all FAQs <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </Section>

      {/* ---------- 12 · CLOSING ---------- */}
      <ClosingWall thumbs={WALL} />
    </>
  );
}
