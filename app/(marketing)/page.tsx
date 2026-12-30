import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  BadgeDollarSign,
  ShieldCheck,
  Sparkles,
  Building2,
  Palette,
  Globe,
  Rocket,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { Tilt } from "@/components/marketing/tilt";
import { TEMPLATES, templateThumb } from "@/lib/catalog/templates";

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
import { packages } from "@/lib/content/pricing";
import { faqs } from "@/lib/content/faqs";
import { formatUSD } from "@/lib/utils";

const included = [
  "Professional multi-page website",
  "Mobile-first, fast & SEO-ready",
  "Start50 web address, first year of hosting included",
  "Delivered in ~30 minutes",
];

const journey = [
  { icon: Sparkles, t: "Start with an idea", status: "Live" },
  { icon: Globe, t: "Launch your website", status: "Live" },
  { icon: Palette, t: "Build your brand", status: "Coming soon" },
  { icon: Building2, t: "Set up the business", status: "Coming soon" },
  { icon: Rocket, t: "Get found: SEO and blogs", status: "Live" },
];

const comparison = [
  { label: "Starting price", s50: "$50 one-time", trad: "$2,000+ / vendor", diy: "$0–$30/mo" },
  { label: "Time to launch", s50: "~30 minutes", trad: "Weeks of back-and-forth", diy: "Hours of your time" },
  { label: "Who does the work", s50: "AI + Start50, for you", trad: "Agencies & consultants", diy: "You do it" },
  { label: "Design, words and photos done for you", s50: true, trad: true, diy: false },
  { label: "Change it yourself by chat, any time", s50: true, trad: false, diy: false },
];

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
        <TwoWays />
      </Section>

      {/* ---------- 1c · OUR WORK ---------- */}
      <Section tone="soft" className="py-14 md:py-16">
        <Showcase />
      </Section>

      {/* ---------- 3 · $50 FLAGSHIP ---------- */}
      <Section tone="light">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-violet">The $50 flagship</p>
            <h2 className="mt-2 text-3xl text-navy md:text-4xl">Everything you need to be online — for $50.</h2>
            <p className="mt-3 text-muted-foreground">
              Pay once. Your first year of hosting is included, then US$39 a year. Your own domain is separate.
            </p>
            <ul className="mt-6 space-y-3">
              {included.map((i) => (
                <li key={i} className="flex items-center gap-3 text-[15px] font-medium text-navy">
                  <span className="inline-flex size-6 items-center justify-center rounded-full bg-violet/10 text-violet">
                    <Check className="size-4" />
                  </span>
                  {i}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/build">Start for $50 <ArrowRight className="size-5" /></Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/pricing">See pricing</Link>
              </Button>
            </div>
          </div>

          <Tilt className="rounded-3xl">
            <div className="rounded-3xl border border-border bg-white p-2 shadow-xl shadow-navy/5">
              <div className="rounded-2xl bg-brand-gradient p-8 text-white">
                <p className="text-sm font-semibold text-white/80">Start50 Launch</p>
                <p className="mt-1 font-display text-5xl font-extrabold">$50</p>
                <p className="text-sm text-white/80">one-time · website live in ~30 min</p>
                <div className="mt-6 space-y-2 text-sm">
                  {["Multi-page website", "Mobile + SEO ready", "First year of hosting", "Edit anytime by chat"].map((f) => (
                    <div key={f} className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2">
                      <Check className="size-4 text-gold" /> {f}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <span className="absolute -bottom-3 -right-3 rounded-full bg-gold px-4 py-1.5 text-sm font-bold text-navy shadow-lg">
              ⚡ Live in ~30 min
            </span>
          </Tilt>
        </div>
      </Section>

      {/* ---------- 4 · THE PLATFORM / BUSINESS SETUP ---------- */}
      <Section tone="soft">
        <SectionHeading
          eyebrow="More than a website"
          title="Start with your website. More is coming."
          lead="Websites, blog posts and SEO are available today. Brand and business setup are on the way."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-5">
          {journey.map((j, i) => (
            <div key={j.t} className="relative flex flex-col rounded-2xl border border-border bg-white p-5">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-gradient-soft text-white">
                <j.icon className="size-5" />
              </span>
              <span
                className={`absolute right-4 top-4 rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                  j.status === "Live"
                    ? "bg-violet/10 text-violet"
                    : "bg-softwhite text-muted-foreground"
                }`}
              >
                {j.status}
              </span>
              <p className="mt-4 text-[11px] font-bold text-muted-foreground/70">STEP {i + 1}</p>
              <h3 className="mt-0.5 text-base text-navy">{j.t}</h3>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" variant="outline">
            <Link href="/marketplace">See what is coming <ArrowRight className="size-5" /></Link>
          </Button>
        </div>
      </Section>

      {/* ---------- 8 · COMPARISON ---------- */}
      <Section tone="light">
        <SectionHeading
          eyebrow="Why Start50"
          title="The modern alternative to the traditional way"
        />
        <div className="mx-auto mt-10 max-w-3xl overflow-hidden rounded-2xl border border-border bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-softwhite">
                <th className="p-4 font-semibold text-navy"> </th>
                <th className="p-4 text-center font-extrabold text-navy">Start50</th>
                <th className="p-4 text-center font-semibold text-muted-foreground">Traditional</th>
                <th className="p-4 text-center font-semibold text-muted-foreground">DIY builder</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map((row, i) => (
                <tr key={row.label} className={i % 2 ? "bg-softwhite/50" : ""}>
                  <td className="p-4 font-medium text-navy">{row.label}</td>
                  {([row.s50, row.trad, row.diy] as const).map((cell, idx) => (
                    <td key={idx} className={`p-4 text-center ${idx === 0 ? "font-semibold text-navy" : "text-muted-foreground"}`}>
                      {typeof cell === "boolean" ? (
                        cell ? (
                          <Check className="mx-auto size-5 text-violet" />
                        ) : (
                          <X className="mx-auto size-5 text-muted-foreground/50" />
                        )
                      ) : (
                        cell
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Traditional and DIY figures are typical market ranges for comparison, not quotes.
        </p>
      </Section>

      {/* ---------- 9 · PRICING PREVIEW ---------- */}
      <Section tone="soft">
        <SectionHeading
          eyebrow="Simple pricing"
          title="Your website. $50, once."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {packages.map((p) => (
            <div
              key={p.slug}
              className={`relative flex flex-col rounded-2xl border bg-white p-6 ${
                p.highlight ? "border-violet shadow-lg shadow-violet/10" : p.soon ? "border-dashed border-border" : "border-border"
              }`}
            >
              {p.highlight && (
                <span className="absolute -top-3 left-6 rounded-full bg-violet px-3 py-0.5 text-[11px] font-bold text-white">
                  Available now
                </span>
              )}
              {p.soon && (
                <span className="absolute -top-3 left-6 rounded-full bg-neutral-200 px-3 py-0.5 text-[11px] font-bold text-neutral-600">
                  Coming soon
                </span>
              )}
              <h3 className="text-lg text-navy">{p.name}</h3>
              <p className="mt-2 font-display text-4xl font-extrabold text-navy">
                {formatUSD(p.price)}
                <span className="ml-1 text-sm font-medium text-muted-foreground">{p.cadence}</span>
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{p.tagline}</p>
              {p.soon ? (
                <p className="mt-5 rounded-full border border-dashed border-neutral-300 py-2.5 text-center text-sm font-semibold text-neutral-500">Coming soon</p>
              ) : (
                <Button asChild className="mt-5 w-full">
                  <Link href="/build">{p.cta}</Link>
                </Button>
              )}
            </div>
          ))}
        </div>
        <div className="mt-6 text-center">
          <Link href="/pricing" className="inline-flex items-center gap-1 text-sm font-semibold text-violet hover:underline">
            See full pricing <ArrowRight className="size-4" />
          </Link>
        </div>
      </Section>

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
