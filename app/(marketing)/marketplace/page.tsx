import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section, SectionHeading } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";
import { MarketplaceBrowser } from "@/components/marketplace/marketplace-browser";
import { Icon } from "@/components/icon";
import { getAllProducts, getCategories, getCategoryCounts } from "@/lib/catalog";
import { launchKits } from "@/lib/content/kits";
import { formatUSD } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Services marketplace",
  description:
    "Browse Start50's full marketplace — websites, apps, stores, SEO, content, design, testing, automation, domains and more. Affordable, done-for-you digital services.",
};

export default function MarketplacePage() {
  const products = getAllProducts();
  const categories = getCategories();
  const counts = getCategoryCounts();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="container relative py-16 text-center md:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12.5px] font-semibold text-white/80">
            <span className="size-1.5 rounded-full bg-gold" /> One marketplace, everything to grow
          </span>
          <h1 className="mx-auto mt-5 max-w-2xl text-balance text-4xl text-white md:text-6xl">
            Every service to <span className="text-gradient-brand">launch and grow.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/75">
            Affordable, done-for-you digital services — buy a result, not a technical category.
            Everything shows a clear scope and price before you pay.
          </p>
        </div>
        <div className="rule-brand" />
      </section>

      {/* Category strip */}
      <Section tone="light" className="py-12 md:py-14">
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-3">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/marketplace/${c.slug}`}
              className="group flex items-center gap-4 rounded-2xl border border-border bg-white p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-navy/5"
            >
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy text-gold">
                <Icon name={c.icon} className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-navy">{c.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {c.tagline} · {counts[c.slug] ?? 0}
                </p>
              </div>
              <ArrowRight className="ml-auto size-4 shrink-0 text-violet opacity-0 transition-opacity group-hover:opacity-100" />
            </Link>
          ))}
        </div>
      </Section>

      {/* Launch Kits */}
      <Section tone="soft">
        <SectionHeading
          eyebrow="Business Launch Kits"
          title="Not sure where to start? Buy an outcome."
          lead="Bundles that combine the right services into one result."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {launchKits.map((k) => (
            <div key={k.slug} className="relative flex flex-col rounded-2xl border border-border bg-white p-6">
              {k.popular && (
                <span className="absolute right-4 top-4 rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-bold text-navy">
                  Popular
                </span>
              )}
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-gradient-soft text-white">
                <k.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-base text-navy">{k.name}</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{k.description}</p>
              <p className="mt-4 text-sm font-semibold text-navy">From {formatUSD(k.fromPrice)}</p>
              <Link
                href={`/start?kit=${k.slug}`}
                className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-violet hover:underline"
              >
                Start this kit <ArrowRight className="size-4" />
              </Link>
            </div>
          ))}
        </div>
      </Section>

      {/* Browse all */}
      <Section tone="light">
        <SectionHeading align="left" title="Browse all services" />
        <div className="mt-8">
          <MarketplaceBrowser products={products} categories={categories} />
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
