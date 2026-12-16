import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeading } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";
import { solutions, getSolution } from "@/lib/content/solutions";

export function generateStaticParams() {
  return solutions.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const s = getSolution(slug);
  if (!s) return { title: "Solutions" };
  return {
    title: `${s.name} — ${s.headline}`,
    description: s.lead,
  };
}

export default async function SolutionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const s = getSolution(slug);
  if (!s) notFound();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="container relative py-16 md:py-20">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12.5px] font-semibold text-white/80">
              <s.icon className="size-3.5 text-gold" /> {s.eyebrow}
            </span>
            <h1 className="mt-5 text-balance text-4xl text-white md:text-6xl">{s.headline}</h1>
            <p className="mt-4 text-lg text-white/75">{s.lead}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/start">Start for $50 <ArrowRight className="size-5" /></Link>
              </Button>
              <Button asChild variant="outline-light" size="lg">
                <Link href="/pricing">See pricing</Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="rule-brand" />
      </section>

      {/* Pain points → outcomes */}
      <Section tone="light">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-2xl text-navy">Sound familiar?</h2>
            <ul className="mt-5 space-y-3">
              {s.painPoints.map((p) => (
                <li key={p} className="flex items-start gap-3 text-[15px] text-navy">
                  <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                    <X className="size-4" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-2xl text-navy">How Start50 helps</h2>
            <div className="mt-5 space-y-4">
              {s.outcomes.map((o) => (
                <div key={o.title} className="rounded-2xl border border-border bg-white p-5">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex size-6 items-center justify-center rounded-full bg-violet/10 text-violet">
                      <Check className="size-4" />
                    </span>
                    <h3 className="font-semibold text-navy">{o.title}</h3>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{o.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* Recommended */}
      <Section tone="soft">
        <SectionHeading title="A good place to start" />
        <div className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-4">
          {s.recommended.map((r) => (
            <Link
              key={r.href}
              href={r.href}
              className="group inline-flex items-center gap-2 rounded-2xl border border-border bg-white px-6 py-4 text-sm font-semibold text-navy transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-navy/5"
            >
              {r.title}
              <ArrowRight className="size-4 text-violet transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
