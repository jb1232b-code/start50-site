import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  BadgeDollarSign,
  ShieldCheck,
  Zap,
  Wallet,
  Headset,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { IdeaInput } from "@/components/marketing/idea-input";
import { Section, SectionHeading } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { productMenu } from "@/lib/site";
import { launchKits } from "@/lib/content/kits";
import { packages } from "@/lib/content/pricing";
import { faqs } from "@/lib/content/faqs";
import { solutions } from "@/lib/content/solutions";
import { formatUSD } from "@/lib/utils";

const categories = productMenu.flatMap((c) => c.items);

const included = [
  "Professional multi-page website",
  "Mobile-first, fast & SEO-ready",
  "Free subdomain to go live",
  "Delivered in ~30 minutes",
];

const valueProps = [
  { icon: Wallet, title: "Genuinely affordable", body: "A real website from $50, one-time. No bloated agency quote, no monthly lock-in." },
  { icon: Zap, title: "Fast, not someday", body: "Your starter site is built and live in about 30 minutes — not weeks." },
  { icon: ShieldCheck, title: "Clear scope, no surprises", body: "You see exactly what's included and any renewal costs before you pay." },
  { icon: Headset, title: "Done for you", body: "No builders to learn. Describe your idea; we handle the build." },
];

const steps = [
  { n: "01", t: "Tell us your idea", d: "Describe your business or pick a template. No account needed to start." },
  { n: "02", t: "Configure & pay", d: "Choose your package and add-ons. Transparent scope and price before checkout." },
  { n: "03", t: "Go live", d: "Your site is built and published — typically within 30 minutes." },
];

const comparison = [
  { label: "Starting price", s50: "$50 one-time", agency: "$2,000+", diy: "$0–$30/mo" },
  { label: "Time to live", s50: "~30 minutes", agency: "2–6 weeks", diy: "Hours of your time" },
  { label: "Who does the work", s50: "Done for you", agency: "Done for you", diy: "You do it" },
  { label: "Design quality", s50: "Professional", agency: "Professional", diy: "Depends on you" },
  { label: "Grow later (SEO, store, apps)", s50: true, agency: true, diy: false },
];

export default function HomePage() {
  return (
    <>
      {/* ---------- 1 · HERO ---------- */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="pointer-events-none absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-brand-gradient-soft opacity-30 blur-3xl" aria-hidden />

        <div className="container relative py-20 md:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12.5px] font-semibold text-white/80">
              <span className="size-1.5 rounded-full bg-gold" /> From Idea to Income, Faster.
            </span>
            <h1 className="mt-5 text-balance text-5xl leading-[1.04] text-white md:text-7xl">
              Your business website.
              <br />
              <span className="text-gradient-brand">$50. 30 minutes.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/75">
              Start50 is the most affordable way to launch and grow a digital business. Describe your
              idea and get a real, revenue-ready website — no agency, no DIY builder, no waiting.
            </p>

            <div className="mt-7">
              <IdeaInput />
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/70">
              <span className="inline-flex items-center gap-2"><BadgeDollarSign className="size-4 text-gold" /> From $50, one-time</span>
              <span className="inline-flex items-center gap-2"><Clock className="size-4 text-gold" /> Live in ~30 min</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-gold" /> Clear scope before you pay</span>
            </div>
          </div>
        </div>
        <div className="rule-brand" />
      </section>

      {/* ---------- 2 · VALUE PROPS ---------- */}
      <Section tone="light" className="py-14 md:py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {valueProps.map((v) => (
            <div key={v.title} className="rounded-2xl border border-border bg-white p-6">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-gradient-soft text-white">
                <v.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-lg text-navy">{v.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{v.body}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ---------- 3 · $50 FLAGSHIP ---------- */}
      <Section tone="soft">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-violet">The $50 flagship</p>
            <h2 className="mt-2 text-3xl text-navy md:text-4xl">Everything you need to be online — for $50.</h2>
            <p className="mt-3 text-muted-foreground">
              A functional, professional website with a clear, honest scope. One-time price; optional
              upgrades like your own domain are shown with renewal costs before you buy.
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
                <Link href="/start">Start for $50 <ArrowRight className="size-5" /></Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/pricing">Compare packages</Link>
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl border border-border bg-white p-2 shadow-xl shadow-navy/5">
              <div className="rounded-2xl bg-brand-gradient p-8 text-white">
                <p className="text-sm font-semibold text-white/80">Start50 Launch</p>
                <p className="mt-1 font-display text-5xl font-extrabold">$50</p>
                <p className="text-sm text-white/80">one-time · website live in ~30 min</p>
                <div className="mt-6 space-y-2 text-sm">
                  {["Multi-page website", "Mobile + SEO ready", "Free subdomain", "Edit anytime"].map((f) => (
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
          </div>
        </div>
      </Section>

      {/* ---------- 4 · LAUNCH KITS ---------- */}
      <Section tone="light">
        <SectionHeading
          eyebrow="Business Launch Kits"
          title="Buy an outcome, not a technical category"
          lead="Bundles that combine the right services into one result — so you can launch the thing you actually want."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {launchKits.map((k) => (
            <Link
              key={k.slug}
              href="/pricing"
              className="group relative flex flex-col rounded-2xl border border-border bg-white p-6 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-navy/5"
            >
              {k.popular && (
                <span className="absolute right-4 top-4 rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-bold text-navy">
                  Popular
                </span>
              )}
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-gradient-soft text-white">
                <k.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-lg text-navy">{k.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{k.description}</p>
              <p className="mt-4 text-sm font-semibold text-navy">
                From {formatUSD(k.fromPrice)}
              </p>
              <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-violet">
                Explore <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </Section>

      {/* ---------- 5 · WHAT YOU CAN BUILD ---------- */}
      <Section tone="soft">
        <SectionHeading
          title="More than a website"
          lead="A full marketplace of affordable services to launch, grow and run your business."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="group rounded-2xl border border-border bg-white p-5 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-navy/5"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-gradient-soft text-white">
                {c.icon && <c.icon className="size-5" />}
              </span>
              <h3 className="mt-4 text-lg text-navy">{c.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{c.description}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-violet opacity-0 transition-opacity group-hover:opacity-100">
                Explore <ArrowRight className="size-4" />
              </span>
            </Link>
          ))}
        </div>
      </Section>

      {/* ---------- 6 · HOW IT WORKS ---------- */}
      <Section tone="light">
        <SectionHeading title="From idea to live in three steps" />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="rounded-2xl border border-border bg-white p-6">
              <span className="font-display text-3xl font-extrabold text-gradient-brand">{s.n}</span>
              <h3 className="mt-3 text-lg text-navy">{s.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Button asChild variant="outline" size="lg">
            <Link href="/how-it-works">See how it works <ArrowRight className="size-5" /></Link>
          </Button>
        </div>
      </Section>

      {/* ---------- 7 · COMPARISON ---------- */}
      <Section tone="soft">
        <SectionHeading
          eyebrow="Why Start50"
          title="The sweet spot between an agency and doing it yourself"
          lead="Agency quality and done-for-you convenience, at a price and speed that fit a founder."
        />
        <div className="mx-auto mt-10 max-w-3xl overflow-hidden rounded-2xl border border-border bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-softwhite">
                <th className="p-4 font-semibold text-navy"> </th>
                <th className="p-4 text-center font-extrabold text-navy">Start50</th>
                <th className="p-4 text-center font-semibold text-muted-foreground">Agency</th>
                <th className="p-4 text-center font-semibold text-muted-foreground">DIY builder</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map((row, i) => (
                <tr key={row.label} className={i % 2 ? "bg-softwhite/50" : ""}>
                  <td className="p-4 font-medium text-navy">{row.label}</td>
                  {([row.s50, row.agency, row.diy] as const).map((cell, idx) => (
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
          Agency and DIY figures are typical market ranges for comparison, not quotes.
        </p>
      </Section>

      {/* ---------- 8 · PRICING PREVIEW ---------- */}
      <Section tone="light">
        <SectionHeading
          eyebrow="Simple pricing"
          title="Start at $50. Scale when you're ready."
          lead="One-time prices with a clear scope. No subscriptions required to launch."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {packages.map((p) => (
            <div
              key={p.slug}
              className={`relative flex flex-col rounded-2xl border bg-white p-6 ${
                p.highlight ? "border-violet shadow-lg shadow-violet/10" : "border-border"
              }`}
            >
              {p.highlight && (
                <span className="absolute -top-3 left-6 rounded-full bg-violet px-3 py-0.5 text-[11px] font-bold text-white">
                  Most popular
                </span>
              )}
              <h3 className="text-lg text-navy">{p.name}</h3>
              <p className="mt-2 font-display text-4xl font-extrabold text-navy">
                {formatUSD(p.price)}
                <span className="ml-1 text-sm font-medium text-muted-foreground">{p.cadence}</span>
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{p.tagline}</p>
              <Button asChild className="mt-5 w-full" variant={p.highlight ? "default" : "outline"}>
                <Link href="/start">{p.cta}</Link>
              </Button>
            </div>
          ))}
        </div>
        <div className="mt-6 text-center">
          <Link href="/pricing" className="inline-flex items-center gap-1 text-sm font-semibold text-violet hover:underline">
            See full feature comparison <ArrowRight className="size-4" />
          </Link>
        </div>
      </Section>

      {/* ---------- 9 · SOLUTIONS ---------- */}
      <Section tone="soft">
        <SectionHeading title="Built for every kind of founder" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {solutions.map((s) => (
            <Link
              key={s.slug}
              href={`/solutions/${s.slug}`}
              className="group rounded-2xl border border-border bg-white p-6 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-navy/5"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-navy text-gold">
                <s.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-lg text-navy">{s.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.headline}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-violet opacity-0 transition-opacity group-hover:opacity-100">
                Learn more <ArrowRight className="size-4" />
              </span>
            </Link>
          ))}
        </div>
      </Section>

      {/* ---------- 10 · FAQ ---------- */}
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

      {/* ---------- 11 · FINAL CTA ---------- */}
      <CtaBand />
    </>
  );
}
