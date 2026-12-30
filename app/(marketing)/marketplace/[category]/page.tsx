import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Section, SectionHeading } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";
import { ProductCard } from "@/components/marketplace/product-card";
import { Icon } from "@/components/icon";
import {
  getCategories,
  getCategory,
  getProductsByCategory,
} from "@/lib/catalog";

export function generateStaticParams() {
  return getCategories().map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const c = getCategory(category);
  if (!c) return { title: "Marketplace" };
  return { title: `${c.name} — ${c.tagline}`, description: c.description };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = getCategory(category);
  if (!cat) notFound();

  const products = getProductsByCategory(category);
  const allSoon = products.every((p) => p.availability !== "available");
  const others = getCategories().filter((c) => c.slug !== category);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="container relative py-16 md:py-20">
          <nav className="mb-5 text-sm text-white/60">
            <Link href="/marketplace" className="hover:text-white">Marketplace</Link>
            <span className="mx-2">/</span>
            <span className="text-white/80">{cat.name}</span>
          </nav>
          <div className="flex items-center gap-4">
            <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-white/10 text-gold">
              <Icon name={cat.icon} className="size-7" />
            </span>
            <div>
              <h1 className="text-3xl text-white md:text-5xl">{cat.name}</h1>
              <p className="text-white/70">{cat.tagline}</p>
            </div>
          </div>
          <p className="mt-5 max-w-xl text-lg text-white/75">{cat.description}</p>
          {allSoon && (
            <p className="mt-4 inline-flex rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-semibold text-white/85">
              Coming soon. These services cannot be ordered yet.
            </p>
          )}
        </div>
        <div className="rule-brand" />
      </section>

      {/* Products */}
      <Section tone="light">
        {products.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-softwhite p-10 text-center text-muted-foreground">
            New services are coming to this category soon.
          </div>
        )}
      </Section>

      {/* Other categories */}
      <Section tone="soft" className="py-12 md:py-14">
        <SectionHeading align="left" title="Explore other categories" />
        <div className="mt-6 flex flex-wrap gap-2">
          {others.map((c) => (
            <Link
              key={c.slug}
              href={`/marketplace/${c.slug}`}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-navy transition-colors hover:border-violet hover:text-violet"
            >
              <Icon name={c.icon} className="size-4" /> {c.name}
            </Link>
          ))}
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
