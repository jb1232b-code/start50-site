import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section, SectionHeading } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";
import { MarketplaceBrowser } from "@/components/marketplace/marketplace-browser";
import { Icon } from "@/components/icon";
import { getAllProducts, getCategories, getOpenCategories } from "@/lib/catalog";
import { launchKits } from "@/lib/content/kits";
import { formatUSD } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Services marketplace",
  description:
    "The Start50 website is available today from $50, with your own domain from your dashboard. Apps, stores, design, business email and more are coming soon.",
};

export default function MarketplacePage() {
  const products = getAllProducts();
  const categories = getCategories();
  const open = getOpenCategories();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="container relative py-16 text-center md:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12.5px] font-semibold text-white/80">
            <span className="size-1.5 rounded-full bg-gold" /> Websites today. More services coming soon.
          </span>
          <h1 className="mx-auto mt-5 max-w-2xl text-balance text-4xl text-white md:text-6xl">
            Every service to <span className="text-gradient-brand">launch and grow.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/75">
            Your $50 website is ready to build now. Everything marked Coming soon is on the way and cannot be ordered yet.
          </p>
          <div className="mt-7 flex justify-center">
            <Button asChild size="lg"><Link href="/build">Build my $50 website <ArrowRight className="size-5" /></Link></Button>
          </div>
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
                <p className="truncate text-xs text-muted-foreground">{c.tagline}</p>
                <p className={`mt-0.5 text-[11px] font-bold ${open.has(c.slug) ? "text-violet" : "text-muted-foreground/70"}`}>
                  {open.has(c.slug) ? "Available now" : "Coming soon"}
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
          eyebrow="Business Launch Kits · Coming soon"
          title="Bundles for a whole launch are on the way"
          lead="These kits are not on sale yet. Today, start with the $50 website."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {launchKits.map((k) => (
            <div key={k.slug} className="relative flex flex-col rounded-2xl border border-dashed border-border bg-white p-6">
              <span className="absolute right-4 top-4 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground">
                Coming soon
              </span>
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-gradient-soft text-white">
                <k.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-base text-navy">{k.name}</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{k.description}</p>
              <p className="mt-4 text-sm text-muted-foreground">Planned from {formatUSD(k.fromPrice)}</p>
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
