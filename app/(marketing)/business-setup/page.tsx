import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Check, FileCheck2, Fingerprint, Globe, Layers, Lock, Mail, Plus, Search, ShoppingBag, CalendarCheck, Smartphone, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal, SpotlightGroup } from "@/components/marketing/motion";
import { Tilt } from "@/components/marketing/tilt";
import { BuildUpTower } from "@/components/marketing/build-up-tower";
import { StackCards } from "@/components/marketing/stack-cards";
import { ClosingWall } from "@/components/marketing/closing-wall";
import { STAGES, type StageStatus } from "@/lib/content/business-journey";
import { TEMPLATES, templateThumb } from "@/lib/catalog/templates";
import { wallPicks } from "@/lib/content/wall";

export const metadata: Metadata = {
  title: "Business Setup: start at $50, build the whole business | Start50",
  description:
    "Start with a professional website for $50 today. Then build up: company registration in Singapore and the United States, marketing, apps, security testing and a guided setup. Each step is marked available or coming soon.",
  alternates: { canonical: "/business-setup" },
};

const eyebrow = "text-[12px] font-bold uppercase tracking-[0.2em]";
const WALL = wallPicks(5);
const SHOT = (() => {
  const pick = TEMPLATES.find((t) => t.industry === "cafe") ?? TEMPLATES[0];
  return pick ? templateThumb(pick.id) : "";
})();

const TONE: Record<StageStatus, "live" | "request" | "soon"> = { live: "live", request: "request", mixed: "request", soon: "soon" };

/** A small picture for each step of the journey. */
function StageVisual({ stage }: { stage: string }) {
  const chip = "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold";
  if (stage === "website") {
    return (
      <div className="relative w-full max-w-sm">
        <div className="overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-black/10">
          <div className="flex items-center gap-1.5 border-b border-black/5 px-3 py-2" aria-hidden>
            <span className="size-2 rounded-full bg-neutral-200" /><span className="size-2 rounded-full bg-neutral-200" /><span className="size-2 rounded-full bg-neutral-200" />
            <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] text-neutral-500"><Lock className="size-2.5" /> start50.co/s/your-business</span>
          </div>
          <img src={SHOT} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover object-top" />
        </div>
        <span className="absolute -bottom-3 -right-2 rounded-full bg-gold px-4 py-1.5 font-display text-lg font-extrabold text-navy shadow-lg">$50</span>
      </div>
    );
  }
  if (stage === "company") {
    return (
      <div className="w-full max-w-sm">
        <div className="rounded-2xl bg-white p-4 shadow-xl ring-1 ring-black/5">
          {([[Fingerprint, "Identity check (KYC)", "Online, in minutes"], [FileCheck2, "Company details", "Name, directors, address"], [BadgeCheck, "Registered", "Your company exists"]] as const).map(([Icon, t, d], n) => (
            <div key={t} className={`flex items-center gap-3 py-2 ${n ? "border-t border-black/5" : ""}`}>
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-violet/10 text-violet"><Icon className="size-[18px]" /></span>
              <span className="min-w-0 flex-1"><span className="block text-[13.5px] font-semibold text-navy">{t}</span><span className="block text-[11.5px] text-muted-foreground">{d}</span></span>
              <span className="text-[11px] font-bold text-muted-foreground/50">{n + 1}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className={`${chip} bg-navy text-white`}>Singapore</span>
          <span className={`${chip} bg-navy text-white`}>United States</span>
          <span className={`${chip} border border-dashed border-navy/25 text-muted-foreground`}><Plus className="size-3" /> More to come</span>
        </div>
      </div>
    );
  }
  if (stage === "features") {
    const tiles: [typeof Layers, string, boolean][] = [[Layers, "Extra pages", true], [Wallet, "More edits", true], [Globe, "Your domain", false], [Mail, "Business email", false], [ShoppingBag, "Online store", false], [CalendarCheck, "Bookings", false]];
    return (
      <div className="grid w-full max-w-sm grid-cols-3 gap-2.5">
        {tiles.map(([Icon, label, now]) => (
          <div key={label} className={`rounded-2xl p-3 text-center ${now ? "bg-white shadow-lg ring-1 ring-violet/30" : "border border-dashed border-navy/20 bg-white/50"}`}>
            <Icon className={`mx-auto size-5 ${now ? "text-violet" : "text-muted-foreground/60"}`} />
            <p className={`mt-2 text-[12px] font-semibold leading-tight ${now ? "text-navy" : "text-muted-foreground"}`}>{label}</p>
            <p className={`mt-1 text-[9.5px] font-bold uppercase tracking-wider ${now ? "text-violet" : "text-muted-foreground/60"}`}>{now ? "Now" : "Soon"}</p>
          </div>
        ))}
      </div>
    );
  }
  if (stage === "marketing") {
    return (
      <div className="w-full max-w-sm">
        <div className="rounded-2xl bg-white p-4 shadow-xl ring-1 ring-black/5">
          <p className="flex items-center gap-2 rounded-full bg-neutral-100 px-3 py-2 text-[12.5px] text-neutral-500"><Search className="size-3.5" /> best cafe near me</p>
          <div className="mt-3 rounded-xl bg-violet/[0.06] p-3 ring-1 ring-violet/20">
            <p className="text-[11px] text-emerald-700">your-business.com</p>
            <p className="text-[14px] font-semibold text-[#3b2bd6]">Your business, easier to find</p>
            <div className="mt-1.5 h-1.5 w-11/12 rounded-full bg-neutral-200" /><div className="mt-1 h-1.5 w-2/3 rounded-full bg-neutral-200" />
          </div>
          <div className="mt-2 space-y-1.5 px-3 opacity-50"><div className="h-1.5 w-1/2 rounded-full bg-neutral-200" /><div className="h-1.5 w-4/5 rounded-full bg-neutral-200" /></div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {["SEO", "GEO", "AEO", "Blog posts"].map((c) => <span key={c} className={`${chip} bg-white text-navy shadow ring-1 ring-black/5`}>{c}</span>)}
        </div>
      </div>
    );
  }
  if (stage === "apps") {
    return (
      <div className="flex w-full max-w-sm items-end justify-center gap-3">
        {["iPhone", "Android"].map((os, n) => (
          <div key={os} className={`w-[92px] rounded-[18px] bg-neutral-900 p-1.5 shadow-2xl ${n ? "mb-3" : ""}`}>
            <div className="rounded-[13px] bg-white p-2">
              <div className="mx-auto h-1 w-8 rounded-full bg-neutral-200" />
              <div className="mt-2 h-12 rounded-lg bg-brand-gradient-soft" />
              <div className="mt-1.5 h-1.5 w-3/4 rounded-full bg-neutral-200" /><div className="mt-1 h-1.5 w-1/2 rounded-full bg-neutral-200" />
              <div className="mt-2 h-4 rounded-full bg-gold" />
            </div>
            <p className="pb-0.5 pt-1.5 text-center text-[10px] font-semibold text-white/70">{os}</p>
          </div>
        ))}
        <div className="flex-1 rounded-2xl bg-white p-3 shadow-xl ring-1 ring-black/5">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground">Customers</p>
          {["Aisha R.", "Daniel T.", "Mei L."].map((c) => (
            <div key={c} className="mt-2 flex items-center gap-2 border-t border-black/5 pt-2 text-[11.5px] text-navy">
              <span className="size-5 rounded-full bg-violet/15" /> <span className="flex-1 truncate font-medium">{c}</span> <span className="size-1.5 rounded-full bg-emerald-500" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (stage === "security") {
    return (
      <div className="w-full max-w-sm rounded-2xl bg-white p-4 shadow-xl ring-1 ring-black/5">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-navy text-gold"><Lock className="size-5" /></span>
          <span><span className="block text-[14px] font-semibold text-navy">Security report</span><span className="block text-[11.5px] text-muted-foreground">Independent, from a specialist provider</span></span>
        </div>
        {["Penetration test", "Findings explained", "Help towards certification"].map((t) => (
          <p key={t} className="mt-2.5 flex items-center gap-2 border-t border-black/5 pt-2.5 text-[13px] text-navy"><span className="inline-flex size-5 items-center justify-center rounded-full bg-violet/10 text-violet"><Check className="size-3" /></span> {t}</p>
        ))}
      </div>
    );
  }
  return (
    <div className="w-full max-w-sm">
      <p className="text-[10.5px] font-bold uppercase tracking-wider text-white/45">Your plan, in order</p>
      <div className="mt-3 space-y-2">
        {STAGES.slice(0, 6).map((s, n) => (
          <div key={s.key} className="flex items-center gap-3 rounded-xl bg-white/[0.07] px-3 py-2 ring-1 ring-white/10">
            <span className="font-display text-[11px] font-extrabold text-gold">0{n + 1}</span>
            <s.icon className="size-4 text-white/60" />
            <span className="flex-1 truncate text-[13px] font-medium text-white/85">{s.short}</span>
            {n === 0 && <Check className="size-4 text-gold" />}
          </div>
        ))}
      </div>
    </div>
  );
}

const COUNTRIES: { code: string; name: string; line: string }[] = [
  { code: "SG", name: "Singapore", line: "Company registration, done online." },
  { code: "US", name: "United States", line: "Company registration, done online." },
];

const WHY: { big: string; title: string; body: string }[] = [
  { big: "$50", title: "Be visible first.", body: "A website is the fastest way to look like a real business. Yours can be live tonight, before you register anything." },
  { big: "0", title: "No bundles. No retainers.", body: "Every step has its own price, shown before you pay. Take one step at a time and skip what you do not need." },
  { big: "1", title: "One place for all of it.", body: "Your website, and each service you add after it, are managed from one dashboard with one login." },
];

export default function BusinessSetupPage() {
  return (
    <>
      {/* ---------- HERO: the business, built floor by floor ---------- */}
      <section className="relative isolate overflow-hidden bg-[#07061a] text-white">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-dotgrid opacity-40" aria-hidden />
        <div className="s50-drift pointer-events-none absolute -left-40 top-0 -z-10 size-[560px] rounded-full bg-[#7824E8] opacity-25 blur-[130px]" aria-hidden />
        <div className="s50-drift pointer-events-none absolute -right-40 bottom-0 -z-10 size-[480px] rounded-full bg-[#E50091] opacity-20 blur-[130px]" style={{ ["--delay" as string]: "-9s" }} aria-hidden />
        <div className="container grid items-center gap-14 py-16 md:py-24 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <p className={`${eyebrow} text-gold`}>Business setup</p>
            <h1 className="mt-4 text-balance text-5xl leading-[1.02] text-white md:text-7xl">
              Start at $50. <span className="text-gradient-brand">Build the whole business.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-white/70">
              A website today. Then your company, your marketing, your app and your security, added one step at a time.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link href="/build">Start for $50 <ArrowRight className="size-5" /></Link></Button>
              <Button asChild variant="outline-light" size="lg"><a href="#journey">See the whole journey</a></Button>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/65">
              <span className="inline-flex items-center gap-2"><span className="size-1.5 animate-pulse rounded-full bg-gold" /> Website: available now</span>
              <span className="inline-flex items-center gap-2"><Globe className="size-4 text-gold" /> Companies: Singapore and United States first</span>
            </div>
          </div>
          <BuildUpTower />
        </div>
        <div className="rule-brand" />
      </section>

      {/* ---------- THE JOURNEY: seven steps that stack as the page scrolls ---------- */}
      <section id="journey" className="scroll-mt-16 bg-softwhite pb-8 pt-20 md:pb-12 md:pt-28">
        <div className="container">
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className={`${eyebrow} text-violet`}>The whole journey</p>
            <h2 className="mt-4 text-balance text-5xl leading-[1.04] text-navy md:text-6xl">From a $50 website to a running company.</h2>
            <p className="mt-5 text-lg text-muted-foreground">Seven steps. Take them in order, or only the ones you need. Each is marked, so you always know what you can have today.</p>
          </Reveal>
          <StackCards
            compact className="mt-14"
            cards={STAGES.map((s, n) => ({
              n: `0${n + 1}`, id: s.key, title: s.title, line: s.line, points: s.points, href: s.href, cta: s.cta,
              tag: s.statusLabel, tagTone: TONE[s.status], dark: n === STAGES.length - 1,
              visual: <StageVisual stage={s.key} />,
            }))}
          />
        </div>
      </section>

      {/* ---------- COMPANY REGISTRATION: where, and how ---------- */}
      <section className="relative isolate overflow-hidden bg-[#07061a] py-20 text-white md:py-28">
        <div className="s50-drift pointer-events-none absolute left-1/2 top-0 -z-10 size-[640px] -translate-x-1/2 rounded-full bg-[#7824E8] opacity-20 blur-[140px]" aria-hidden />
        <div className="container">
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className={`${eyebrow} text-gold`}>Company registration · Coming soon</p>
            <h2 className="mt-4 text-balance text-5xl leading-[1.04] text-white md:text-6xl">A real company, <span className="text-gradient-brand">registered online.</span></h2>
            <p className="mt-5 text-lg text-white/60">Prove who you are once (KYC). The rest is prepared and filed for you.</p>
          </Reveal>

          {/* the path: identity check, details, filed, registered */}
          <Reveal delay={100} className="relative mx-auto mt-12 max-w-4xl">
            <div className="pointer-events-none absolute inset-x-8 top-6 hidden h-px overflow-hidden bg-white/15 md:block" aria-hidden>
              <span className="s50-travel absolute top-0 h-px w-[14%] bg-gradient-to-r from-transparent via-gold to-transparent" style={{ animation: "s50travel 4.5s linear infinite" }} />
            </div>
            <ol className="grid grid-cols-2 gap-6 md:grid-cols-4">
              {([[Fingerprint, "Identity check", "KYC, done online"], [FileCheck2, "Company details", "Name, directors, address"], [Layers, "Filed for you", "With the registry"], [BadgeCheck, "Registered", "Your company exists"]] as const).map(([Icon, t, d], n) => (
                <li key={t} className="relative text-center">
                  <span className="relative mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-[#15122f] text-gold ring-1 ring-white/15"><Icon className="size-[22px]" /></span>
                  <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-white/40">Step {n + 1}</p>
                  <p className="text-base font-semibold text-white">{t}</p>
                  <p className="text-sm text-white/55">{d}</p>
                </li>
              ))}
            </ol>
          </Reveal>

          <SpotlightGroup className="mx-auto mt-14 grid max-w-4xl gap-5 md:grid-cols-3">
            {COUNTRIES.map((c, n) => (
              <Reveal key={c.code} delay={n * 110} className="h-full">
                <Tilt max={5} className="h-full rounded-[1.25rem]">
                  <div className="s50-aurora h-full rounded-[1.25rem]">
                    <div className="flex h-full flex-col rounded-[calc(1.25rem-1.5px)] bg-[#0e0c26] p-7">
                      <p className="font-display text-6xl font-extrabold leading-none text-white">{c.code}</p>
                      <h3 className="mt-4 text-xl text-white">{c.name}</h3>
                      <p className="mt-1 flex-1 text-sm text-white/60">{c.line}</p>
                      <p className="mt-5 text-[11px] font-bold uppercase tracking-wider text-gold">First to open · Coming soon</p>
                    </div>
                  </div>
                </Tilt>
              </Reveal>
            ))}
            <Reveal delay={220} className="h-full">
              <div className="flex h-full flex-col rounded-[1.25rem] border border-dashed border-white/20 p-7">
                <p className="inline-flex size-[60px] items-center justify-center rounded-2xl bg-white/5 text-white/60"><Plus className="size-7" /></p>
                <h3 className="mt-4 text-xl text-white/85">More countries</h3>
                <p className="mt-1 flex-1 text-sm text-white/55">Added after the first two are open.</p>
                <Link href="/business-setup/plan" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gold hover:underline">Build your setup plan <ArrowRight className="size-4" /></Link>
              </div>
            </Reveal>
          </SpotlightGroup>
          <p className="mx-auto mt-10 max-w-2xl text-center text-xs text-white/40">Company registration is not open yet. Requirements and government fees differ by country and are shown before you pay.</p>
        </div>
      </section>

      {/* ---------- WHY START AT $50 ---------- */}
      <section className="relative overflow-hidden bg-white py-20 md:py-28">
        <div className="container">
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className={`${eyebrow} text-violet`}>Why start at $50</p>
            <h2 className="mt-4 text-balance text-5xl leading-[1.04] text-navy md:text-6xl">Small first step. Nothing wasted.</h2>
          </Reveal>
          <SpotlightGroup className="mx-auto mt-14 grid max-w-5xl gap-5 md:grid-cols-3">
            {WHY.map((w, n) => (
              <Reveal key={w.title} delay={n * 100} className="h-full">
                <div className="s50-float h-full" style={{ ["--lift" as string]: "-8px", ["--sway" as string]: "0deg", ["--dur" as string]: `${7 + n}s`, ["--delay" as string]: `${-n * 1.6}s` }}>
                  <div className="s50-spot h-full">
                    <div className="s50-spot-in flex h-full flex-col p-7">
                      <p className="font-display text-6xl font-extrabold leading-none text-gradient-brand">{w.big}</p>
                      <h3 className="mt-5 text-xl text-navy">{w.title}</h3>
                      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{w.body}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </SpotlightGroup>
          <Reveal delay={150} className="mx-auto mt-12 max-w-3xl rounded-3xl bg-softwhite px-7 py-6 text-center">
            <p className="text-[15px] text-navy">
              <span className="font-semibold">Already selling on Instagram, or already running a business?</span>{" "}
              <span className="text-muted-foreground">You do not need to register anything to start. Your website links straight to the shop and payment tools you already use.</span>
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Running something larger, with several products or teams?{" "}
              <Link href="/contact#sales" className="font-semibold text-violet hover:underline">Talk to sales</Link>
            </p>
          </Reveal>
        </div>
      </section>

      <ClosingWall
        thumbs={WALL}
        eyebrow="The first step is live today"
        title={<>Start with $50. <span className="text-gradient-brand">Build from there.</span></>}
      />
    </>
  );
}
