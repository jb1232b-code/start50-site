import Link from "next/link";
import { ArrowRight, Check, X, Lock, Sparkles, Globe, Palette, Building2, Search, Smartphone, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tilt } from "@/components/marketing/tilt";
import { OfferExplorer } from "@/components/marketing/offer-explorer";
import { FeatureStage } from "@/components/marketing/feature-stage";
import { WallStage, type WallItem } from "@/components/marketing/site-wall";
import { StackCards } from "@/components/marketing/stack-cards";
import { Reveal, SpotlightGroup } from "@/components/marketing/motion";
import { packages, enquiryHref } from "@/lib/content/pricing";
import { formatUSD } from "@/lib/utils";

/* The home page sections below the hero. Each one is built from a few shared pieces
   (components/marketing/motion.tsx and the s50-* classes in globals.css) so the whole page
   moves in one consistent, unhurried way. */

const eyebrow = "text-[12px] font-bold uppercase tracking-[0.2em]";

/* ------------------------------------------------------------------ 1 · the $50 offer */


export function OfferStage({ wall }: { wall: WallItem[] }) {
  return (
    <WallStage
      items={wall} dim={0.5} tilt={{ x: 22, z: -7 }} scale={1.02} speed={78} at={{ left: "64%", top: "50%" }}
      className="bg-[#07061a] py-20 text-white md:py-28"
      mask="linear-gradient(90deg, #07061a 0%, rgba(7,6,26,0.96) 45%, rgba(7,6,26,0.5) 66%, rgba(7,6,26,0.28) 100%), linear-gradient(to bottom, #07061a 0%, rgba(7,6,26,0) 20%, rgba(7,6,26,0) 80%, #07061a 100%)"
    >
      {/* on a phone the words sit over the wall, so it is turned well down */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[#07061a]/75 lg:hidden" aria-hidden />
      <div className="s50-drift pointer-events-none absolute -left-40 top-10 -z-10 size-[520px] rounded-full bg-[#7824E8] opacity-25 blur-[120px]" aria-hidden />
      <div className="s50-drift pointer-events-none absolute -right-40 bottom-0 -z-10 size-[460px] rounded-full bg-[#E50091] opacity-20 blur-[120px]" style={{ ["--delay" as string]: "-9s" }} aria-hidden />
      <div className="container pointer-events-none grid items-center gap-14 lg:grid-cols-2">
        <Reveal className="pointer-events-auto">
          <p className={`${eyebrow} text-gold`}>The $50 website</p>
          <h2 className="mt-4 text-balance text-5xl leading-[1.02] text-white md:text-6xl">Everything you need to be online.</h2>
          <p className="mt-5 max-w-md text-lg text-white/65">Pay once. Your first year of hosting is included, then US$39 a year.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/build">Start for $50 <ArrowRight className="size-5" /></Link></Button>
            <Button asChild variant="outline-light" size="lg"><Link href="/pricing">See pricing</Link></Button>
          </div>
        </Reveal>

        <div className="pointer-events-auto"><OfferExplorer /></div>
      </div>
    </WallStage>
  );
}

/* ------------------------------------------------------------------ 1b · the steps, stacking as you scroll */

export const STEPS: { n: string; title: string; line: string; href: string; cta: string }[] = [
  { n: "01", title: "Describe your business.", line: "One sentence is enough. Stuck? We help you write it. Or pick one of 1,200+ templates.", href: "/build", cta: "Start now" },
  { n: "02", title: "See your website.", line: "Designed, written and illustrated while you wait, within five minutes. Nothing is charged yet.", href: "/templates", cta: "See examples" },
  { n: "03", title: "Make it yours.", line: "Change the words, the colours or the photos by typing what you want.", href: "/build", cta: "Try it" },
  { n: "04", title: "Pay $50, once.", line: "Only when you like what you see. Your first year of hosting is included.", href: "/pricing", cta: "See pricing" },
  { n: "05", title: "Go live.", line: "Your website is published the moment you pay, on a secure connection, open to customers anywhere.", href: "/build", cta: "Start for $50" },
];

/** A small picture of each step, drawn the way it looks in the real product. */
function StepVisual({ n, shot }: { n: string; shot: string }) {
  if (n === "01") {
    return (
      <div className="w-full max-w-sm rounded-2xl bg-white p-4 shadow-xl ring-1 ring-black/5">
        <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground">Describe your business idea</p>
        <p className="mt-2 text-[15px] leading-snug text-navy">A home bakery in Tampines making custom celebration cakes<span className="s50-caret ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 bg-violet" /></p>
        <div className="mt-3 flex justify-end"><span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-1.5 text-[12px] font-semibold text-navy">Start for $50 <ArrowRight className="size-3.5" /></span></div>
      </div>
    );
  }
  if (n === "02") {
    return (
      <div className="relative w-full max-w-sm">
        <div className="overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-black/10">
          <div className="flex items-center gap-1.5 border-b border-black/5 px-3 py-2" aria-hidden>
            <span className="size-2 rounded-full bg-neutral-200" /><span className="size-2 rounded-full bg-neutral-200" /><span className="size-2 rounded-full bg-neutral-200" />
          </div>
          <img src={shot} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover object-top" />
        </div>
        <span className="absolute -bottom-3 -right-2 inline-flex items-center gap-1.5 rounded-full bg-navy px-3.5 py-1.5 text-[12px] font-semibold text-white shadow-lg"><Check className="size-3.5 text-gold" /> Ready in under 5 minutes</span>
      </div>
    );
  }
  if (n === "03") {
    return (
      <div className="w-full max-w-sm space-y-2 text-[13px]">
        <div className="ml-auto w-fit rounded-2xl rounded-br-md bg-navy px-4 py-2 text-white shadow-lg">Make the headline shorter</div>
        <div className="mr-auto inline-flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-md bg-white px-4 py-2 font-semibold text-navy shadow-lg ring-1 ring-black/5"><Check className="size-4 text-violet" /> Updated</div>
        <div className="ml-auto w-fit rounded-2xl rounded-br-md bg-navy px-4 py-2 text-white shadow-lg">Use warmer colours</div>
        <div className="mr-auto flex w-fit items-center gap-2 rounded-2xl rounded-bl-md bg-white px-4 py-2 shadow-lg ring-1 ring-black/5">
          {["#C2410C", "#F59E0B", "#FDE68A", "#7C2D12"].map((c) => <span key={c} className="size-5 rounded-full ring-1 ring-black/10" style={{ background: c }} />)}
          <span className="font-semibold text-navy">Updated</span>
        </div>
      </div>
    );
  }
  if (n === "04") {
    return (
      <div className="w-full max-w-xs rounded-2xl bg-white p-5 text-center shadow-xl ring-1 ring-black/5">
        <p className="font-display text-6xl font-extrabold leading-none text-navy">$50</p>
        <p className="mt-1 text-sm text-muted-foreground">one-time</p>
        <div className="mt-4 space-y-1.5 text-left text-[12.5px]">
          <div className="flex items-center justify-between rounded-lg bg-softwhite px-3 py-2"><span className="text-muted-foreground">Hosting, year one</span><span className="inline-flex items-center gap-1 font-semibold text-violet"><Check className="size-3.5" /> Included</span></div>
          <div className="flex items-center justify-between rounded-lg bg-softwhite px-3 py-2"><span className="text-muted-foreground">Monthly fee</span><span className="font-semibold text-navy">None</span></div>
        </div>
      </div>
    );
  }
  return (
    <div className="w-full max-w-sm">
      <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-[13px] text-white ring-1 ring-white/15">
        <Lock className="size-4 shrink-0 text-gold" />
        <span className="truncate">https://start50.co/s/your-business</span>
        <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300"><span className="size-1.5 animate-pulse rounded-full bg-emerald-400" /> Live</span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold text-white/80">
        {([[Lock, "Secure"], [Globe, "Worldwide"], [Smartphone, "Phone-ready"]] as const).map(([Icon, label]) => (
          <span key={label} className="rounded-xl bg-white/[0.07] px-2 py-3 ring-1 ring-white/10"><Icon className="mx-auto mb-1.5 size-4 text-gold" />{label}</span>
        ))}
      </div>
    </div>
  );
}

/** The five steps as cards that stack in front of each other while the page scrolls (see stack-cards.tsx). */
export function StackSteps({ shot, heading = true }: { shot: string; heading?: boolean }) {
  return (
    <section className="bg-softwhite pb-8 pt-20 md:pb-12 md:pt-28">
      <div className="container">
        {heading && (
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className={`${eyebrow} text-violet`}>How it works</p>
            <h2 className="mt-4 text-balance text-5xl leading-[1.04] text-navy md:text-6xl">From one sentence to live.</h2>
            <p className="mt-5 text-lg text-muted-foreground">Five steps. About 30 minutes. Keep scrolling.</p>
          </Reveal>
        )}
        <StackCards
          className={heading ? "mt-14" : ""}
          cards={STEPS.map((st, n) => ({ ...st, tag: `Step ${n + 1} of ${STEPS.length}`, dark: n === STEPS.length - 1, visual: <StepVisual n={st.n} shot={shot} /> }))}
        />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 1c · what every website comes with */

export function BuiltIn() {
  return (
    <section className="bg-white py-20 md:py-28">
      <div className="container">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className={`${eyebrow} text-violet`}>Built into every website</p>
          <h2 className="mt-4 text-balance text-5xl leading-[1.04] text-navy md:text-6xl">Secure. Phone-ready. Live everywhere.</h2>
          <p className="mt-5 text-lg text-muted-foreground">Nothing to set up. Nothing extra to pay.</p>
        </Reveal>
        <Reveal delay={120} className="mt-12"><FeatureStage /></Reveal>
        <p className="mt-8 text-center">
          <Link href="/marketplace/launch/website" className="inline-flex items-center gap-1 text-sm font-semibold text-violet hover:underline">See everything in the $50 website <ArrowRight className="size-4" /></Link>
        </p>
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
              {p.soon || p.enquiry ? (
                <div className="s50-spot h-full" style={dark}>
                  <div className="s50-spot-in flex h-full flex-col p-7">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-white/45">{p.enquiry ? "Automated: coming soon" : "Coming soon"}</p>
                    <h3 className="mt-3 text-xl text-white/85">{p.name}</h3>
                    <p className="mt-3 font-display text-5xl font-extrabold text-white/80">{formatUSD(p.price)}</p>
                    <p className="mt-3 flex-1 text-sm text-white/55">{p.tagline}</p>
                    {p.enquiry ? (
                      <>
                        <Link href={enquiryHref(p.name)} className="mt-6 inline-flex items-center justify-center gap-1.5 rounded-full bg-white/10 py-2.5 text-center text-sm font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white hover:text-navy">
                          Enquire <ArrowRight className="size-4" />
                        </Link>
                        <p className="mt-2 text-center text-[11px] text-white/45">Built to order by our team today.</p>
                      </>
                    ) : (
                      <p className="mt-6 rounded-full border border-dashed border-white/20 py-2.5 text-center text-sm font-semibold text-white/50">Coming soon</p>
                    )}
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
