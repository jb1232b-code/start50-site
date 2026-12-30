import Link from "next/link";
import { ArrowRight, Check, X, FileText, ShieldCheck, MessageSquareText, Mail, Sparkles, Globe, Palette, Building2, Search, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tilt } from "@/components/marketing/tilt";
import { Layer, ParallaxStage, Reveal, SpotlightGroup } from "@/components/marketing/motion";
import { packages } from "@/lib/content/pricing";
import { formatUSD } from "@/lib/utils";

/* The home page sections below the hero. Each one is built from a few shared pieces
   (components/marketing/motion.tsx and the s50-* classes in globals.css) so the whole page
   moves in one consistent, unhurried way. */

const eyebrow = "text-[12px] font-bold uppercase tracking-[0.2em]";

/* ------------------------------------------------------------------ 1 · the $50 offer */

const CHIPS: { icon: LucideIcon; label: string; sub: string; pos: string; depth: number; dur: string; delay: string; r: string }[] = [
  { icon: FileText, label: "Up to 5 pages", sub: "Written for you", pos: "left-0 top-4 md:-left-6", depth: 26, dur: "7s", delay: "0s", r: "-4deg" },
  { icon: ShieldCheck, label: "Hosting, year one", sub: "Included", pos: "right-0 top-0 md:-right-4", depth: 34, dur: "8.5s", delay: "-2s", r: "3deg" },
  { icon: Mail, label: "Contact form", sub: "Messages in your dashboard", pos: "left-2 bottom-6 md:-left-10", depth: 38, dur: "9s", delay: "-4s", r: "3deg" },
  { icon: MessageSquareText, label: "Edit by chat", sub: "10 free edits a day", pos: "right-0 bottom-14 md:-right-8", depth: 22, dur: "7.5s", delay: "-1s", r: "-3deg" },
];

export function OfferStage({ thumbs }: { thumbs: string[] }) {
  return (
    <section className="relative isolate overflow-hidden bg-[#07061a] py-20 text-white md:py-28">
      <div className="s50-drift pointer-events-none absolute -left-40 top-10 -z-10 size-[520px] rounded-full bg-[#7824E8] opacity-25 blur-[120px]" aria-hidden />
      <div className="s50-drift pointer-events-none absolute -right-40 bottom-0 -z-10 size-[460px] rounded-full bg-[#E50091] opacity-20 blur-[120px]" style={{ ["--delay" as string]: "-9s" }} aria-hidden />
      <div className="container grid items-center gap-14 lg:grid-cols-2">
        <Reveal>
          <p className={`${eyebrow} text-gold`}>The $50 website</p>
          <h2 className="mt-4 text-balance text-5xl leading-[1.02] text-white md:text-6xl">Everything you need to be online.</h2>
          <p className="mt-5 max-w-md text-lg text-white/65">Pay once. Your first year of hosting is included, then US$39 a year.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/build">Start for $50 <ArrowRight className="size-5" /></Link></Button>
            <Button asChild variant="outline-light" size="lg"><Link href="/pricing">See pricing</Link></Button>
          </div>
        </Reveal>

        <ParallaxStage className="relative mx-auto flex h-[460px] w-full max-w-lg items-center justify-center md:h-[520px]">
          {/* turning light behind everything */}
          <div className="pointer-events-none absolute size-[420px] rounded-full opacity-60 blur-3xl" aria-hidden
            style={{ background: "conic-gradient(from 0deg, #FF7900, #E50091, #7824E8, #00DFF5, #FFC400, #FF7900)", animation: "s50spin 22s linear infinite" }} />
          {/* two real websites, floating behind the card */}
          {thumbs.slice(0, 2).map((src, n) => (
            <Layer key={src} depth={n ? -18 : -26} className={`absolute hidden sm:block ${n ? "right-2 top-16" : "left-0 bottom-20"}`}>
              <div className="s50-float w-44 overflow-hidden rounded-xl opacity-70 shadow-2xl ring-1 ring-white/15"
                style={{ ["--r" as string]: n ? "9deg" : "-10deg", ["--dur" as string]: n ? "10s" : "11s", ["--delay" as string]: n ? "-3s" : "-6s" }}>
                <img src={src} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover object-top" />
              </div>
            </Layer>
          ))}
          {/* the price card */}
          <Layer depth={10} className="relative z-10">
            <Tilt max={7} className="rounded-[26px]">
              <div className="s50-aurora rounded-[26px] shadow-[0_40px_120px_-30px_rgba(120,36,232,0.8)]">
                <div className="w-[270px] rounded-[24.5px] bg-[#0d0b24] p-8 text-center">
                  <p className="text-sm font-semibold text-white/60">Start50 Launch</p>
                  <p className="mt-2 font-display text-7xl font-extrabold leading-none text-white">$50</p>
                  <p className="mt-2 text-sm text-white/60">one-time</p>
                  <div className="my-6 h-px bg-white/10" />
                  <p className="text-sm font-semibold text-gold">See it before you pay</p>
                </div>
              </div>
            </Tilt>
          </Layer>
          {/* what is in it, floating around the card */}
          {CHIPS.map((c) => (
            <Layer key={c.label} depth={c.depth} className={`absolute z-20 ${c.pos}`}>
              <div className="s50-float flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 shadow-xl ring-1 ring-white/15 backdrop-blur-md"
                style={{ ["--r" as string]: c.r, ["--dur" as string]: c.dur, ["--delay" as string]: c.delay }}>
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-white/10 text-gold"><c.icon className="size-[18px]" /></span>
                <span className="text-left">
                  <span className="block text-sm font-semibold text-white">{c.label}</span>
                  <span className="block text-[11px] text-white/55">{c.sub}</span>
                </span>
              </div>
            </Layer>
          ))}
        </ParallaxStage>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 2 · what is live, what is next */

const JOURNEY: { icon: LucideIcon; title: string; line: string; live: boolean; href: string }[] = [
  { icon: Sparkles, title: "Your idea", line: "One sentence is enough", live: true, href: "/build" },
  { icon: Globe, title: "Your website", line: "Live for $50", live: true, href: "/marketplace/launch/website" },
  { icon: Search, title: "Get found", line: "SEO and blog posts", live: true, href: "/marketplace/growth/seo-geo-aeo" },
  { icon: Palette, title: "Your brand", line: "Logo and identity", live: false, href: "/marketplace/design" },
  { icon: Building2, title: "Your company", line: "Registration and setup", live: false, href: "/business-setup" },
];

export function JourneyCards() {
  return (
    <section className="relative overflow-hidden bg-white py-20 md:py-28">
      <div className="container">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className={`${eyebrow} text-violet`}>More than a website</p>
          <h2 className="mt-4 text-balance text-5xl leading-[1.04] text-navy md:text-6xl">Start with a website. Grow from there.</h2>
        </Reveal>
        <SpotlightGroup className="relative mt-14">
          {/* a thread of light running through the steps */}
          <div className="pointer-events-none absolute inset-x-6 top-1/2 hidden h-px -translate-y-1/2 overflow-hidden bg-gradient-to-r from-transparent via-violet/25 to-transparent lg:block" aria-hidden>
            <span className="s50-travel absolute top-0 h-px w-[12%] bg-gradient-to-r from-transparent via-violet to-transparent" style={{ animation: "s50travel 5s linear infinite" }} />
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {JOURNEY.map((j, n) => (
              <Reveal key={j.title} delay={n * 90}>
                <div className="s50-float h-full" style={{ ["--lift" as string]: "-8px", ["--sway" as string]: "0deg", ["--dur" as string]: `${7 + n}s`, ["--delay" as string]: `${-n * 1.3}s` }}>
                  <Link href={j.href} className="s50-spot block h-full">
                    <div className="s50-spot-in flex h-full flex-col p-6">
                      <span className={`inline-flex size-12 items-center justify-center rounded-2xl text-white ${j.live ? "bg-brand-gradient-soft shadow-lg shadow-violet/30" : "bg-neutral-300"}`}>
                        <j.icon className="size-[22px]" />
                      </span>
                      <h3 className="mt-6 text-xl text-navy">{j.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{j.line}</p>
                      <p className={`mt-6 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${j.live ? "text-violet" : "text-muted-foreground/70"}`}>
                        <span className={`size-1.5 rounded-full ${j.live ? "animate-pulse bg-violet" : "bg-neutral-300"}`} />
                        {j.live ? "Available now" : "Coming soon"}
                      </p>
                    </div>
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </SpotlightGroup>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 3 · compared with the other ways */

const COMPARE: { label: string; s50: string | boolean; trad: string | boolean; diy: string | boolean }[] = [
  { label: "Starting price", s50: "$50, once", trad: "$2,000+", diy: "$0–$30 a month" },
  { label: "Time to launch", s50: "About 30 minutes", trad: "Weeks", diy: "Hours of your time" },
  { label: "Who does the work", s50: "Done for you", trad: "An agency", diy: "You" },
  { label: "Design, words and photos included", s50: true, trad: true, diy: false },
  { label: "Change it yourself by chat", s50: true, trad: false, diy: false },
];

function CompareRows({ pick, dark = false }: { pick: "s50" | "trad" | "diy"; dark?: boolean }) {
  return (
    <dl className="mt-6 space-y-4">
      {COMPARE.map((row) => {
        const v = row[pick];
        return (
          <div key={row.label}>
            <dt className={`text-[11px] font-semibold uppercase tracking-wider ${dark ? "text-white/45" : "text-muted-foreground/70"}`}>{row.label}</dt>
            <dd className={`mt-0.5 flex items-center gap-2 text-[15px] font-semibold ${dark ? "text-white" : "text-navy"}`}>
              {typeof v === "boolean"
                ? v ? <><Check className={`size-4 ${dark ? "text-gold" : "text-violet"}`} /> Yes</> : <><X className="size-4 text-muted-foreground/50" /> <span className="text-muted-foreground">No</span></>
                : v}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export function CompareFan() {
  const side = "rounded-3xl border border-border bg-white p-7 shadow-sm transition-transform duration-700 ease-out hover:![transform:none]";
  return (
    <section className="relative overflow-hidden bg-softwhite py-20 md:py-28">
      <div className="container">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className={`${eyebrow} text-violet`}>Why Start50</p>
          <h2 className="mt-4 text-balance text-5xl leading-[1.04] text-navy md:text-6xl">Not an agency. Not a blank editor.</h2>
        </Reveal>
        <Reveal delay={120}>
          <div className="mx-auto mt-14 grid max-w-5xl items-center gap-6 [perspective:1800px] md:grid-cols-3">
            <div className={`${side} order-2 md:order-1 md:[transform:rotateY(14deg)_scale(0.94)]`}>
              <h3 className="text-lg text-muted-foreground">Traditional agency</h3>
              <CompareRows pick="trad" />
            </div>
            <Tilt max={4} className="order-1 rounded-3xl md:order-2 md:z-10 md:scale-[1.05]">
              <div className="s50-aurora rounded-3xl shadow-[0_50px_120px_-40px_rgba(120,36,232,0.75)]">
                <div className="rounded-[22.5px] bg-[#0d0b24] p-8">
                  <h3 className="text-2xl text-white">Start50</h3>
                  <CompareRows pick="s50" dark />
                  <Button asChild className="mt-7 w-full" size="lg"><Link href="/build">Start for $50 <ArrowRight className="size-5" /></Link></Button>
                </div>
              </div>
            </Tilt>
            <div className={`${side} order-3 md:[transform:rotateY(-14deg)_scale(0.94)]`}>
              <h3 className="text-lg text-muted-foreground">DIY website builder</h3>
              <CompareRows pick="diy" />
            </div>
          </div>
        </Reveal>
        <p className="mt-10 text-center text-xs text-muted-foreground">Agency and DIY figures are typical market ranges for comparison, not quotes.</p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 4 · pricing */

export function PricingGlass() {
  const dark = { ["--spot-base" as string]: "rgba(255,255,255,0.10)", ["--spot-bg" as string]: "#0e0c26", ["--spot" as string]: "#a56bff", ["--spot-soft" as string]: "rgba(165,107,255,0.16)", ["--spot-shadow" as string]: "rgba(120,36,232,0.6)" };
  return (
    <section className="relative isolate overflow-hidden bg-[#07061a] py-20 text-white md:py-28">
      <div className="s50-drift pointer-events-none absolute left-1/2 top-0 -z-10 size-[640px] -translate-x-1/2 rounded-full bg-[#7824E8] opacity-20 blur-[140px]" aria-hidden />
      <div className="container">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className={`${eyebrow} text-gold`}>Simple pricing</p>
          <h2 className="mt-4 text-balance text-5xl leading-[1.04] text-white md:text-6xl">Your website. <span className="text-gradient-brand">$50, once.</span></h2>
          <p className="mt-5 text-lg text-white/60">Pay only for what you need, when you need it.</p>
        </Reveal>
        <SpotlightGroup className="mx-auto mt-14 grid max-w-5xl items-stretch gap-6 md:grid-cols-3">
          {packages.map((p, n) => (
            <Reveal key={p.slug} delay={n * 110} className="h-full">
              {p.soon ? (
                <div className="s50-spot h-full" style={dark}>
                  <div className="s50-spot-in flex h-full flex-col p-7">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-white/45">Coming soon</p>
                    <h3 className="mt-3 text-xl text-white/85">{p.name}</h3>
                    <p className="mt-3 font-display text-5xl font-extrabold text-white/70">{formatUSD(p.price)}</p>
                    <p className="mt-3 flex-1 text-sm text-white/50">{p.tagline}</p>
                    <p className="mt-6 rounded-full border border-dashed border-white/20 py-2.5 text-center text-sm font-semibold text-white/50">Coming soon</p>
                  </div>
                </div>
              ) : (
                <Tilt max={4} className="h-full rounded-[1.25rem]">
                  <div className="s50-aurora h-full rounded-[1.25rem] shadow-[0_40px_110px_-40px_rgba(255,196,0,0.55)]">
                    <div className="flex h-full flex-col rounded-[calc(1.25rem-1.5px)] bg-[#0e0c26] p-7">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-gold">Available now</p>
                      <h3 className="mt-3 text-xl text-white">{p.name}</h3>
                      <p className="mt-3 font-display text-6xl font-extrabold text-white">{formatUSD(p.price)}<span className="ml-2 text-sm font-medium text-white/50">{p.cadence}</span></p>
                      <p className="mt-3 flex-1 text-sm text-white/60">{p.tagline}</p>
                      <Button asChild className="mt-6 w-full" size="lg"><Link href="/build">{p.cta} <ArrowRight className="size-5" /></Link></Button>
                    </div>
                  </div>
                </Tilt>
              )}
            </Reveal>
          ))}
        </SpotlightGroup>
        <p className="mt-10 text-center">
          <Link href="/pricing" className="inline-flex items-center gap-1 text-sm font-semibold text-white/80 hover:text-white">See full pricing <ArrowRight className="size-4" /></Link>
        </p>
      </div>
    </section>
  );
}
