import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Quote } from "lucide-react";
import { Section } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";
import { posts } from "@/lib/content/posts";
import { SHOWCASE } from "@/lib/content/showcase";

const STORIES = SHOWCASE.filter((s) => s.quote?.approved);

export const metadata: Metadata = {
  title: "Resources",
  description:
    "Practical guides on launching and growing a digital business — getting online fast, domains, and what makes a website convert.",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export default function ResourcesPage() {
  const [featured, ...rest] = posts;
  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="container relative py-14 text-center md:py-16">
          <h1 className="text-balance text-4xl text-white md:text-5xl">
            Guides &amp; <span className="text-gradient-brand">playbooks</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-white/75">
            Practical, no-fluff advice on getting online and growing — written for founders, not
            search engines.
          </p>
        </div>
        <div className="rule-brand" />
      </section>

      <Section tone="light">
        {/* Featured */}
        <Link
          href={`/resources/${featured.slug}`}
          className="group grid overflow-hidden rounded-3xl border border-border bg-white md:grid-cols-2"
        >
          <div className="relative min-h-[220px] bg-brand-gradient">
            <div className="absolute inset-0 bg-dotgrid opacity-30" aria-hidden />
            <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-navy">
              {featured.category}
            </span>
          </div>
          <div className="p-7 md:p-9">
            <h2 className="text-2xl text-navy group-hover:text-violet">{featured.title}</h2>
            <p className="mt-3 text-muted-foreground">{featured.description}</p>
            <div className="mt-5 flex items-center gap-4 text-xs text-muted-foreground">
              <span>{formatDate(featured.date)}</span>
              <span className="inline-flex items-center gap-1"><Clock className="size-3.5" /> {featured.readMinutes} min read</span>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-violet">
              Read guide <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </Link>

        {/* Rest */}
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {rest.map((p) => (
            <Link
              key={p.slug}
              href={`/resources/${p.slug}`}
              className="group rounded-2xl border border-border bg-white p-6 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-navy/5"
            >
              <span className="text-[12px] font-bold uppercase tracking-wider text-violet">{p.category}</span>
              <h3 className="mt-2 text-lg text-navy group-hover:text-violet">{p.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
              <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                <span>{formatDate(p.date)}</span>
                <span className="inline-flex items-center gap-1"><Clock className="size-3.5" /> {p.readMinutes} min</span>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      {STORIES.length > 0 && (
        <Section tone="soft">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-violet">Customer stories</p>
              <h2 className="mt-2 text-3xl text-navy md:text-4xl">In our customers&apos; own words</h2>
            </div>
            <Link href="/resources/customer-stories" className="inline-flex items-center gap-1 text-sm font-semibold text-violet hover:underline">
              Read the stories <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {STORIES.map((s) => (
              <Link key={s.name} href="/resources/customer-stories" className="group flex h-full flex-col rounded-2xl border border-border bg-white p-7 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-navy/5">
                <Quote className="size-6 text-gold" aria-hidden />
                <p className="mt-3 flex-1 text-lg font-medium leading-snug text-navy">{s.quote!.text}</p>
                <p className="mt-5 text-sm font-semibold text-navy">{s.quote!.author}</p>
                <p className="text-sm text-muted-foreground">{s.quote!.role}</p>
              </Link>
            ))}
          </div>
        </Section>
      )}

      <CtaBand />
    </>
  );
}
