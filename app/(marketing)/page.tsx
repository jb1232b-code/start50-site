import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  BadgeDollarSign,
  ShieldCheck,
  Zap,
  Wallet,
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
  { icon: Wallet, title: "Wholesale, not retail", body: "We aggregate the tools and services a business needs and pass the savings on. Real value, not agency mark-ups." },
  { icon: Zap, title: "Minutes, not months", body: "Your website is built and live in about 30 minutes. The rest of your setup moves at the same pace." },
  { icon: Sparkles, title: "Built by AI to sell", body: "AI builds, writes and lays out a site designed to turn visitors into customers — a professional result without a team." },
  { icon: ShieldCheck, title: "Clear scope, no lock-in", body: "You see exactly what's included and any renewal costs before you pay. One-time pricing, no surprises." },
];

const journey = [
  { icon: Sparkles, t: "Start with an idea", d: "Describe your business in a sentence. No account, no jargon, no builder to learn.", status: "Live" },
  { icon: Globe, t: "Launch your website", d: "A real, multi-page site — built, written and live in ~30 minutes for $50.", status: "Live" },
  { icon: Palette, t: "Build your brand", d: "Logo, identity and content, generated and refined with AI at a fraction of agency cost.", status: "Live" },
  { icon: Building2, t: "Set up the business", d: "Company registration, accounting and compliance — guided, aggregated, wholesale-priced.", status: "Coming soon" },
  { icon: Rocket, t: "Grow and run it", d: "SEO, store, bookings, payments and IT — add what you need as you scale, all in one place.", status: "Rolling out" },
];

const steps = [
  { n: "01", t: "Tell us your idea", d: "Describe your business or pick a template. No account needed to start." },
  { n: "02", t: "Configure & pay", d: "Choose your package and add-ons. Transparent scope and price before checkout." },
  { n: "03", t: "Go live", d: "Your site is built and published — typically within 30 minutes." },
];

const comparison = [
  { label: "Starting price", s50: "$50 one-time", trad: "$2,000+ / vendor", diy: "$0–$30/mo" },
  { label: "Time to launch", s50: "~30 minutes", trad: "Weeks of back-and-forth", diy: "Hours of your time" },
  { label: "Who does the work", s50: "AI + Start50, for you", trad: "Agencies & consultants", diy: "You do it" },
  { label: "Website + brand + business setup", s50: true, trad: "Separate vendors", diy: false },
  { label: "One place to launch, grow & run", s50: true, trad: false, diy: false },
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
              <span className="size-1.5 rounded-full bg-gold" /> The modern, AI-powered way to start a business
            </span>
            <h1 className="mt-5 text-balance text-5xl leading-[1.04] text-white md:text-7xl">
              A website that wins
              <br />
              <span className="text-gradient-brand">customers. $50.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/75">
              Describe your business and AI builds a professional, mobile-first website designed to
              sell — live in about 30 minutes, for a one-time $50. Already on Instagram or taking
              payments? It plugs straight into the shop and tools you already use.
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
              A functional, professional website with a clear, honest scope. You pay once, with your first
              year of hosting included; after that hosting is US$39 a year. Your own domain is separate and
              always shown with its yearly price before you buy. It's the
              fastest, cheapest way to put your business on the map — and your first step onto the platform.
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

      {/* ---------- 4 · THE PLATFORM / BUSINESS SETUP ---------- */}
      <Section tone="light">
        <SectionHeading
          eyebrow="More than a website"
          title="Start — and run — a whole business, the modern way"
          lead="Setting up a business shouldn't need a lawyer on retainer or a five-figure agency. Start50 aggregates the services a business actually needs and delivers them with AI, at wholesale prices, in one place."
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
              <p className="mt-1 text-sm text-muted-foreground">{j.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" variant="outline">
            <Link href="/business-setup">Explore business setup <ArrowRight className="size-5" /></Link>
          </Button>
          <Button asChild size="lg" variant="ghost">
            <Link href="/marketplace">Browse the marketplace</Link>
          </Button>
        </div>
      </Section>

      {/* ---------- 5 · LAUNCH KITS ---------- */}
      <Section tone="soft">
        <SectionHeading
          eyebrow="Business Launch Kits"
          title="Buy an outcome, not a technical category"
          lead="Bundles that combine the right services into one result — so you can launch the thing you actually want, not a pile of tools you have to assemble."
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

      {/* ---------- 6 · MARKETPLACE OF SERVICES ---------- */}
      <Section tone="light">
        <SectionHeading
          title="One marketplace for everything a business needs"
          lead="Websites, apps, commerce, growth, content, design and more — modern, AI-powered services at prices a founder can actually afford."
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

      {/* ---------- 7 · HOW IT WORKS ---------- */}
      <Section tone="soft">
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

      {/* ---------- 8 · COMPARISON ---------- */}
      <Section tone="light">
        <SectionHeading
          eyebrow="Why Start50"
          title="The modern alternative to the traditional way"
          lead="The old way means a different vendor for every step — an agency for the site, a firm for the company, a consultant for IT. Start50 aggregates it into one AI-powered platform."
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

      {/* ---------- 10 · SOLUTIONS ---------- */}
      <Section tone="light">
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

      {/* ---------- 11 · FAQ ---------- */}
      <Section tone="soft">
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

      {/* ---------- 12 · FINAL CTA ---------- */}
      <CtaBand />
    </>
  );
}
