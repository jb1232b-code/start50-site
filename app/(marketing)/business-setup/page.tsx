import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  Globe,
  Palette,
  Building2,
  Rocket,
  Check,
  Wallet,
  Clock,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeading } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";

export const metadata: Metadata = {
  title: "Business Setup — Start a whole business, the modern way | Start50",
  description:
    "Start50 is a modern AI platform and marketplace that aggregates everything you need to start and run a business — website, brand, company registration, tools and growth — at wholesale prices. Start from $50.",
  alternates: { canonical: "/business-setup" },
};

const stages = [
  {
    icon: Globe,
    status: "Available now",
    title: "A professional website in 30 minutes",
    body: "Describe your idea and AI builds a real, multi-page site — written, designed and live for $50. It's the fastest way to look like a real business from day one.",
    points: ["Multi-page, mobile-first & SEO-ready", "Free subdomain, or bring your own", "Edit anytime by chat"],
    cta: { label: "Start for $50", href: "/start" },
  },
  {
    icon: Palette,
    status: "Available now",
    title: "A brand that looks the part",
    body: "Logo, colours, copy and imagery, generated and refined with AI. The kind of identity that used to cost thousands and take weeks — done in an afternoon.",
    points: ["AI logo & visual identity", "On-brand copy across your site", "Product & marketing imagery"],
    cta: { label: "Explore design", href: "/marketplace/design" },
  },
  {
    icon: Building2,
    status: "Coming soon · early access",
    title: "Set up the actual company",
    body: "Company registration, business accounts, accounting and compliance — guided end-to-end and aggregated with trusted partners at wholesale rates. No lawyer on retainer, no hidden fees.",
    points: ["Guided company registration", "Accounting & compliance help", "Partner-fulfilled, wholesale-priced"],
    cta: { label: "Build your setup plan", href: "/business-setup/plan" },
  },
  {
    icon: Rocket,
    status: "Rolling out",
    title: "Tools to grow and run it",
    body: "Online store, bookings, payments, SEO, content, chatbots and IT support — add what you need as you scale, all from one marketplace, all at founder-friendly prices.",
    points: ["Store, bookings & payments", "SEO, content & social", "IT, automation & support"],
    cta: { label: "Browse the marketplace", href: "/marketplace" },
  },
];

const whyPoints = [
  { icon: Wallet, title: "Wholesale, aggregated pricing", body: "We bring together the services a business needs and negotiate at scale, so you pay far less than going vendor by vendor." },
  { icon: Sparkles, title: "AI instead of overhead", body: "Modern AI does the building, writing and configuring — so there's no agency team to pay for and no weeks of waiting." },
  { icon: Layers, title: "One platform, not ten", body: "Website, brand, company and tools live in one place with one login — instead of a dozen vendors you have to stitch together." },
  { icon: ShieldCheck, title: "Honest scope, no lock-in", body: "You always see what's included and what renewals cost before you pay. One-time pricing wherever we can." },
];

export default function BusinessSetupPage() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-brand-gradient-soft opacity-30 blur-3xl" aria-hidden />
        <div className="container relative py-20 md:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12.5px] font-semibold text-white/80">
              <span className="size-1.5 rounded-full bg-gold" /> The business platform behind the $50 website
            </span>
            <h1 className="mt-5 text-balance text-4xl leading-[1.08] text-white md:text-6xl">
              Starting a business shouldn't be a <span className="text-gradient-brand">backyard conversation.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/75">
              Whether you're an SMB, a student, a parent or someone with a side-hustle and a plan,
              Start50 gives you what big companies have always had — just faster, and at a fraction of
              the cost. AI does the work; wholesale pricing keeps it affordable; one platform keeps it simple.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/start">Start your website — $50 <ArrowRight className="size-5" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/20 bg-white/5 text-white hover:bg-white/10">
                <Link href="/business-setup/plan">Build your setup plan</Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/70">
              <span className="inline-flex items-center gap-2"><Wallet className="size-4 text-gold" /> Wholesale prices</span>
              <span className="inline-flex items-center gap-2"><Clock className="size-4 text-gold" /> AI speed</span>
              <span className="inline-flex items-center gap-2"><Layers className="size-4 text-gold" /> One platform</span>
            </div>
          </div>
        </div>
        <div className="rule-brand" />
      </section>

      {/* Website-first reassurance */}
      <Section tone="light" className="py-10">
        <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-softwhite px-6 py-5 text-center text-[15px] text-navy">
          <span className="font-semibold">Already selling on Instagram, or already running a business with payments sorted?</span>{" "}
          <span className="text-muted-foreground">
            You don&apos;t need to register anything to start — a professional website is the fastest win,
            and it links straight to the shop and payment tools you already use.
          </span>
        </div>
      </Section>

      {/* STAGES */}
      <Section tone="light">
        <SectionHeading
          eyebrow="The journey"
          title="From an idea to a running business"
          lead="Start with a website today, then add each piece as you're ready. Some stages are live now; others are rolling out — we'll always tell you which is which."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {stages.map((s) => (
            <div key={s.title} className="flex flex-col rounded-3xl border border-border bg-white p-7">
              <div className="flex items-center justify-between">
                <span className="inline-flex size-12 items-center justify-center rounded-xl bg-brand-gradient-soft text-white">
                  <s.icon className="size-6" />
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    s.status === "Available now" ? "bg-violet/10 text-violet" : "bg-softwhite text-muted-foreground"
                  }`}
                >
                  {s.status}
                </span>
              </div>
              <h3 className="mt-5 text-xl text-navy">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
              <ul className="mt-4 space-y-2">
                {s.points.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-sm text-navy">
                    <Check className="mt-0.5 size-4 shrink-0 text-violet" /> {p}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-6">
                <Button asChild variant="outline">
                  <Link href={s.cta.href}>{s.cta.label} <ArrowRight className="size-4" /></Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* WHY THE MODERN WAY */}
      <Section tone="soft">
        <SectionHeading
          eyebrow="Why it's different"
          title="Not a hosting company. Not a website builder. A business platform."
          lead="Start50 isn't the old model of renting you servers or handing you a blank editor. We're a modern AI company that aggregates the services a business needs and delivers them, done-for-you, at wholesale prices."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {whyPoints.map((w) => (
            <div key={w.title} className="rounded-2xl border border-border bg-white p-6">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-navy text-gold">
                <w.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-lg text-navy">{w.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{w.body}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* FOR SMBs MOVING OVER */}
      <Section tone="light">
        <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-gradient-to-br from-white to-softwhite p-8 text-center md:p-12">
          <p className="text-[12px] font-bold uppercase tracking-wider text-violet">For growing businesses</p>
          <h2 className="mt-2 text-3xl text-navy md:text-4xl">Thinking of moving your business online — or off an agency?</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            If you're paying multiple vendors for your website, marketing, tools and IT, Start50 can
            consolidate it into one modern, AI-powered platform — usually for a fraction of what you
            pay today. Tell us your setup and we'll map a migration.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link href="/contact">Talk to us <ArrowRight className="size-5" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/pricing">See pricing</Link>
            </Button>
          </div>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
