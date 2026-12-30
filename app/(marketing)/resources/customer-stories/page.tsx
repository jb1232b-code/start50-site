import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tilt } from "@/components/marketing/tilt";
import { Reveal } from "@/components/marketing/motion";
import { SHOWCASE } from "@/lib/content/showcase";

export const metadata: Metadata = {
  title: "Customer stories",
  description:
    "Live businesses on websites designed and built by the Start50 team, in their founders' own words.",
};

const eyebrow = "text-[12px] font-bold uppercase tracking-[0.2em]";

/* Only stories whose wording the person quoted has approved are shown (see lib/content/showcase.ts). */
const STORIES = SHOWCASE.filter((s) => s.quote?.approved);

export default function CustomerStoriesPage() {
  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="relative isolate overflow-hidden bg-[#07061a] text-white">
        <div className="s50-drift pointer-events-none absolute -left-40 -top-20 -z-10 size-[560px] rounded-full bg-[#7824E8] opacity-30 blur-[130px]" aria-hidden />
        <div className="s50-drift pointer-events-none absolute -right-40 bottom-0 -z-10 size-[480px] rounded-full bg-[#E50091] opacity-20 blur-[130px]" style={{ ["--delay" as string]: "-8s" }} aria-hidden />
        <div className="container py-20 md:py-28">
          <p className={`${eyebrow} text-gold`}>Customer stories</p>
          <h1 className="mt-5 max-w-4xl text-balance text-5xl leading-[1.02] text-white md:text-7xl">
            In our customers&apos; <span className="text-gradient-brand">own words.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-white/70">
            Live businesses, on websites designed and built by the Start50 team.
          </p>
        </div>
        <div className="rule-brand" />
      </section>

      {/* ---------- One story each ---------- */}
      {STORIES.map((s, n) => (
        <section key={s.name} className={n % 2 ? "bg-softwhite py-20 md:py-28" : "bg-white py-20 md:py-28"}>
          <div className="container grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal className={n % 2 ? "lg:order-2" : ""}>
              <Tilt max={4} className="rounded-3xl">
                <a href={s.url} target="_blank" rel="noopener" aria-label={`Open the ${s.name} website`}
                  className="group block overflow-hidden rounded-3xl bg-neutral-100 shadow-[0_50px_100px_-40px_rgba(9,6,40,0.55)] ring-1 ring-border">
                  <img src={s.image} alt={`Home page of the ${s.name} website`} width={1200} height={750} loading={n ? "lazy" : "eager"}
                    className="aspect-[16/10] w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" />
                </a>
              </Tilt>
            </Reveal>
            <Reveal delay={120}>
              <p className={`${eyebrow} text-violet`}>{s.kind}</p>
              <figure className="mt-5">
                <Quote className="size-9 text-gold" aria-hidden />
                <blockquote className="mt-4 text-balance font-display text-3xl font-bold leading-[1.15] text-navy md:text-[2.6rem]">
                  {s.quote!.text}
                </blockquote>
                <figcaption className="mt-7 flex items-center gap-3">
                  <span className="inline-flex size-11 items-center justify-center rounded-full bg-brand-gradient-soft text-sm font-bold text-white" aria-hidden>
                    {s.quote!.author.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                  </span>
                  <span>
                    <span className="block font-semibold text-navy">{s.quote!.author}</span>
                    <span className="block text-sm text-muted-foreground">{s.quote!.role}</span>
                  </span>
                </figcaption>
              </figure>
              <p className="mt-7 max-w-lg text-muted-foreground">{s.blurb}</p>
              <a href={s.url} target="_blank" rel="noopener"
                className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-navy px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-navy hover:text-white">
                Visit {s.url.replace(/^https?:\/\//, "")} <ArrowUpRight className="size-4" />
              </a>
            </Reveal>
          </div>
        </section>
      ))}

      {/* ---------- What these are, and what to do next ---------- */}
      <section className="relative isolate overflow-hidden bg-[#07061a] py-20 text-white md:py-24">
        <div className="s50-drift pointer-events-none absolute left-1/2 top-0 -z-10 size-[520px] -translate-x-1/2 rounded-full bg-[#7824E8] opacity-25 blur-[130px]" aria-hidden />
        <div className="container text-center">
          <Reveal>
            <h2 className="mx-auto max-w-3xl text-balance text-4xl leading-[1.05] text-white md:text-6xl">
              Yours could be <span className="text-gradient-brand">live tonight.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-white/65">
              These two are custom projects built by our team. The $50 builder makes a complete website from one sentence, and you see it before you pay.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg"><Link href="/build">Start for $50 <ArrowRight className="size-5" /></Link></Button>
              <Button asChild variant="outline-light" size="lg"><Link href="/contact#sales">Ask about a custom site</Link></Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
