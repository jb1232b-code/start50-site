import Link from "next/link";
import { ArrowRight, Check, Clock, BadgeDollarSign, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IdeaInput } from "@/components/marketing/idea-input";
import { productMenu } from "@/lib/site";

const categories = productMenu.flatMap((c) => c.items);

const included = [
  "Professional multi-page website",
  "Mobile-first, fast & SEO-ready",
  "Free subdomain to go live",
  "Delivered in ~30 minutes",
];

const steps = [
  { n: "01", t: "Tell us your idea", d: "Describe your business or pick a template. No account needed to start." },
  { n: "02", t: "Configure & pay", d: "Choose your package and add-ons. Transparent scope and price before checkout." },
  { n: "03", t: "Go live", d: "Your site is built and published — typically within 30 minutes." },
];

export default function HomePage() {
  return (
    <>
      {/* ---------- HERO ---------- */}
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

      {/* ---------- $50 OFFER ---------- */}
      <section className="bg-softwhite py-16 md:py-20">
        <div className="container grid items-center gap-10 md:grid-cols-2">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-violet">The $50 flagship</p>
            <h2 className="mt-2 text-3xl md:text-4xl">Everything you need to be online — for $50.</h2>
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
      </section>

      {/* ---------- WHAT YOU CAN BUILD ---------- */}
      <section className="py-16 md:py-20">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl md:text-4xl">More than a website</h2>
            <p className="mt-3 text-muted-foreground">
              A full marketplace of affordable services to launch, grow and run your business — buy a
              result, not a technical category.
            </p>
          </div>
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
        </div>
      </section>

      {/* ---------- HOW IT WORKS ---------- */}
      <section className="bg-softwhite py-16 md:py-20">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl md:text-4xl">From idea to live in three steps</h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="rounded-2xl border border-border bg-white p-6">
                <span className="font-display text-3xl font-extrabold text-gradient-brand">{s.n}</span>
                <h3 className="mt-3 text-lg text-navy">{s.t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button asChild size="lg">
              <Link href="/start">Start for $50 <ArrowRight className="size-5" /></Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
