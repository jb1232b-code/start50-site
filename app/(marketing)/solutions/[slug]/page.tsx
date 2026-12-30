import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ClosingWall } from "@/components/marketing/closing-wall";
import { Tilt } from "@/components/marketing/tilt";
import { Layer, ParallaxStage, Reveal, SpotlightGroup } from "@/components/marketing/motion";
import { solutions, getSolution } from "@/lib/content/solutions";
import { TEMPLATES, templateThumb } from "@/lib/catalog/templates";

export function generateStaticParams() {
  return solutions.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = getSolution(slug);
  if (!s) return { title: "Solutions" };
  return { title: `${s.name} — ${s.headline}`, description: s.lead };
}

const eyebrow = "text-[12px] font-bold uppercase tracking-[0.2em]";

/** One real template for each kind of business named for this audience. */
function examples(industries: string[]) {
  return industries.flatMap((industry, n) => {
    const all = TEMPLATES.filter((t) => t.industry === industry);
    const pick = all[(n * 4 + 1) % Math.max(all.length, 1)];
    return pick ? [{ id: pick.id, label: pick.industryLabel, src: templateThumb(pick.id) }] : [];
  });
}

export default async function SolutionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = getSolution(slug);
  if (!s) notFound();
  const ex = examples(s.industries);
  const others = solutions.filter((o) => o.slug !== s.slug);

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="relative isolate overflow-hidden bg-[#07061a] text-white">
        <div className="s50-drift pointer-events-none absolute -left-40 -top-20 -z-10 size-[560px] rounded-full bg-[#7824E8] opacity-30 blur-[130px]" aria-hidden />
        <div className="s50-drift pointer-events-none absolute -right-40 bottom-0 -z-10 size-[480px] rounded-full bg-[#E50091] opacity-20 blur-[130px]" style={{ ["--delay" as string]: "-8s" }} aria-hidden />
        <div className="container grid items-center gap-12 py-20 md:py-28 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[12.5px] font-semibold text-white/80">
              <s.icon className="size-3.5 text-gold" /> {s.eyebrow}
            </span>
            <h1 className="mt-6 text-balance text-5xl leading-[1.02] text-white md:text-6xl xl:text-7xl">{s.headline}</h1>
            <p className="mt-6 max-w-xl text-lg text-white/70">{s.lead}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link href={s.cta.primary.href}>{s.cta.primary.label} <ArrowRight className="size-5" /></Link></Button>
              <Button asChild variant="outline-light" size="lg"><Link href={s.cta.secondary.href}>{s.cta.secondary.label}</Link></Button>
            </div>
          </div>

          {/* real websites for this kind of customer, floating */}
          <ParallaxStage className="relative mx-auto hidden h-[480px] w-full max-w-lg lg:block">
            <div className="pointer-events-none absolute left-1/2 top-1/2 size-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-50 blur-3xl" aria-hidden
              style={{ background: "conic-gradient(from 0deg, #FF7900, #E50091, #7824E8, #00DFF5, #FFC400, #FF7900)", animation: "s50spin 24s linear infinite" }} />
            {ex.slice(0, 3).map((e, n) => {
              const spot = ["left-0 top-6 w-72", "right-0 top-36 w-80 z-10", "left-10 bottom-2 w-64"][n];
              return (
                <Layer key={e.id} depth={[18, 34, 26][n]} className={`absolute ${spot}`}>
                  <div className="s50-float" style={{ ["--r" as string]: ["-7deg", "5deg", "-3deg"][n], ["--dur" as string]: `${9 + n * 1.5}s`, ["--delay" as string]: `${-n * 2.5}s` }}>
                    <Tilt max={6} className="rounded-2xl">
                      <Link href={`/t/${e.id}`} className="block overflow-hidden rounded-2xl shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/15">
                        <img src={e.src} alt={`${e.label} website made with Start50`} className="aspect-[16/10] w-full object-cover object-top" />
                      </Link>
                    </Tilt>
                  </div>
                </Layer>
              );
            })}
          </ParallaxStage>
        </div>
        <div className="rule-brand" />
      </section>

      {/* ---------- The numbers ---------- */}
      <section className="bg-white py-16 md:py-20">
        <div className="container grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {s.facts.map((f, n) => (
            <Reveal key={f.big} delay={n * 90}>
              <p className="whitespace-nowrap font-display text-6xl font-extrabold leading-none text-gradient-brand xl:text-7xl">{f.big}</p>
              <p className="mt-3 max-w-[15rem] text-base font-medium text-navy">{f.small}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- For larger customers: what there is beyond one $50 site ---------- */}
      {s.beyond && (
        <section className="relative isolate overflow-hidden bg-[#07061a] py-20 text-white md:py-28">
          <div className="s50-drift pointer-events-none absolute -right-40 top-0 -z-10 size-[520px] rounded-full bg-[#7824E8] opacity-25 blur-[130px]" aria-hidden />
          <div className="s50-drift pointer-events-none absolute -left-40 bottom-0 -z-10 size-[460px] rounded-full bg-[#00DFF5] opacity-10 blur-[130px]" style={{ ["--delay" as string]: "-7s" }} aria-hidden />
          <div className="container">
            <Reveal>
              <p className={`${eyebrow} text-gold`}>Beyond the $50 start</p>
              <h2 className="mt-4 max-w-4xl text-balance text-5xl leading-[1.04] text-white md:text-6xl">{s.beyond.title}</h2>
              <p className="mt-5 max-w-2xl text-lg text-white/65">{s.beyond.lead}</p>
            </Reveal>
            <SpotlightGroup className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {s.beyond.items.map((b, n) => (
                <Reveal key={b.title} delay={n * 90} className="h-full">
                  <Link href={b.href} className="s50-spot group block h-full" style={{ ["--spot-base" as string]: "rgba(255,255,255,0.14)", ["--spot-bg" as string]: "#0d0b24", ["--spot" as string]: "#FFC400", ["--spot-soft" as string]: "rgba(255,196,0,0.10)", ["--spot-shadow" as string]: "rgba(255,196,0,0.35)" }}>
                    <span className="s50-spot-in flex h-full flex-col p-7">
                      {b.tag && <span className="w-fit rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-gold ring-1 ring-white/15">{b.tag}</span>}
                      <span className="mt-6 block text-2xl font-semibold leading-tight text-white">{b.title}</span>
                      <span className="mt-3 block flex-1 text-[15px] leading-relaxed text-white/65">{b.body}</span>
                      <span className="mt-6 inline-flex size-10 items-center justify-center rounded-full bg-white/10 text-gold ring-1 ring-white/15 transition-all group-hover:bg-gold group-hover:text-navy"><ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" /></span>
                    </span>
                  </Link>
                </Reveal>
              ))}
            </SpotlightGroup>
            <Reveal className="mt-10 flex flex-wrap items-center gap-4">
              <Button asChild size="lg"><Link href="/contact#sales">Talk to sales <ArrowRight className="size-5" /></Link></Button>
              <p className="text-sm text-white/50">Email or WhatsApp. Sales enquiries only.</p>
            </Reveal>
          </div>
        </section>
      )}

      {/* ---------- The old way, and this way ---------- */}
      <section className="bg-softwhite py-20 md:py-28">
        <div className="container">
          <Reveal>
            <p className={`${eyebrow} text-violet`}>Sound familiar?</p>
            <h2 className="mt-4 max-w-4xl text-balance text-5xl leading-[1.04] text-navy md:text-6xl">{s.statement}</h2>
          </Reveal>
          <div className="mt-14 grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <Reveal>
              <div className="h-full rounded-3xl bg-white p-8 ring-1 ring-border">
                <h3 className="text-lg text-muted-foreground">The old way</h3>
                <ul className="mt-6 space-y-5">
                  {s.painPoints.map((p) => (
                    <li key={p} className="flex items-start gap-3 text-lg font-medium leading-snug text-navy/70">
                      <span className="mt-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-400"><X className="size-4" /></span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <SpotlightGroup className="grid gap-5 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {s.outcomes.map((o, n) => (
                <Reveal key={o.title} delay={n * 100} className="h-full">
                  <div className="s50-spot h-full">
                    <div className="s50-spot-in flex h-full flex-col p-7">
                      <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-brand-gradient-soft text-white shadow-lg shadow-violet/30"><Check className="size-5" /></span>
                      <h3 className="mt-6 text-2xl leading-tight text-navy">{o.title}</h3>
                      <p className="mt-3 text-[15px] text-muted-foreground">{o.body}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </SpotlightGroup>
          </div>
        </div>
      </section>

      {/* ---------- How it works for you ---------- */}
      <section className="relative isolate overflow-hidden bg-[#07061a] py-20 text-white md:py-28">
        <div className="s50-drift pointer-events-none absolute left-1/2 top-0 -z-10 size-[620px] -translate-x-1/2 rounded-full bg-[#7824E8] opacity-20 blur-[140px]" aria-hidden />
        <div className="container">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className={`${eyebrow} text-gold`}>How it works for you</p>
              <h2 className="mt-4 text-balance text-5xl leading-[1.04] text-white md:text-6xl">Three steps. No meetings.</h2>
            </div>
            <Link href="/how-it-works" className="inline-flex items-center gap-1 text-sm font-semibold text-white/80 hover:text-white">The full walkthrough <ArrowRight className="size-4" /></Link>
          </Reveal>
          <SpotlightGroup className="mt-14 grid gap-6 md:grid-cols-3">
            {s.steps.map((st, n) => (
              <Reveal key={st.title} delay={n * 110} className="h-full">
                <div className="s50-spot h-full" style={{ ["--spot-base" as string]: "rgba(255,255,255,0.10)", ["--spot-bg" as string]: "#0e0c26", ["--spot" as string]: "#a56bff", ["--spot-soft" as string]: "rgba(165,107,255,0.16)", ["--spot-shadow" as string]: "rgba(120,36,232,0.6)" }}>
                  <div className="s50-spot-in flex h-full flex-col p-8">
                    <p className="font-display text-7xl font-extrabold leading-none text-gradient-brand">{n + 1}</p>
                    <h3 className="mt-6 text-2xl leading-tight text-white">{st.title}</h3>
                    <p className="mt-3 text-[15px] text-white/60">{st.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </SpotlightGroup>
        </div>
      </section>

      {/* ---------- Real examples ---------- */}
      <section className="bg-white py-20 md:py-28">
        <div className="container">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className={`${eyebrow} text-violet`}>Made for businesses like yours</p>
              <h2 className="mt-4 text-balance text-5xl leading-[1.04] text-navy md:text-6xl">Start from something close.</h2>
            </div>
            <Link href="/templates" className="inline-flex items-center gap-1 text-sm font-semibold text-violet hover:underline">All 1,200+ templates <ArrowRight className="size-4" /></Link>
          </Reveal>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ex.map((e, n) => (
              <Reveal key={e.id} delay={(n % 3) * 90}>
                <Tilt max={4} className="rounded-2xl">
                  <Link href={`/t/${e.id}`} className="group block overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-shadow duration-300 hover:shadow-2xl hover:shadow-navy/15">
                    <img src={e.src} alt={`${e.label} website template`} loading="lazy" className="aspect-[16/10] w-full object-cover object-top" />
                    <span className="flex items-center justify-between px-5 py-4 text-[15px] font-semibold text-navy">
                      {e.label}
                      <ArrowUpRight className="size-4 text-violet transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Where to go next ---------- */}
      <section className="bg-softwhite py-20 md:py-28">
        <div className="container">
          <Reveal>
            <p className={`${eyebrow} text-violet`}>Keep exploring</p>
            <h2 className="mt-4 text-balance text-5xl leading-[1.04] text-navy md:text-6xl">Everything else you might need.</h2>
          </Reveal>
          <SpotlightGroup className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {s.explore.map((x, n) => (
              <Reveal key={x.href} delay={(n % 3) * 90} className="h-full">
                <Link href={x.href} className="s50-spot group block h-full">
                  <span className="s50-spot-in flex h-full items-start justify-between gap-4 p-7">
                    <span>
                      <span className="block text-2xl leading-tight text-navy font-display font-bold">{x.title}</span>
                      <span className="mt-2 block text-[15px] text-muted-foreground">{x.body}</span>
                    </span>
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-navy/15 text-navy transition-all group-hover:border-navy group-hover:bg-navy group-hover:text-white"><ArrowRight className="size-5" /></span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </SpotlightGroup>

          <div className="mt-14 flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold text-muted-foreground">Start50 is also for</span>
            {others.map((o) => (
              <Link key={o.slug} href={`/solutions/${o.slug}`} className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-sm font-semibold text-navy transition-colors hover:border-violet hover:text-violet">
                <o.icon className="size-4" /> {o.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ClosingWall
        thumbs={[...ex.map((e) => e.src), ...examples([...s.industries].reverse()).map((e) => e.src), ...examples(["cafe", "florist", "yoga-studio", "bakery", "photographer", "spa"]).map((e) => e.src)].filter((v, i, a) => a.indexOf(v) === i)}
        eyebrow={s.eyebrow}
        title={<span className="text-gradient-brand">{s.closing}</span>}
        sub={s.beyond ? "One sentence. Five minutes. A fixed price per site." : "One sentence. Five minutes. $50, once."}
      />
    </>
  );
}
