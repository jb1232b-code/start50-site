import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Check, X, Clock, RefreshCw, ShieldCheck, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeading } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { Icon } from "@/components/icon";
import { ProductCard } from "@/components/marketplace/product-card";
import {
  getCategory,
  getProduct,
  getProductParams,
  getProductsByCategory,
} from "@/lib/catalog";
import { formatUSD } from "@/lib/utils";
import type { Package } from "@/lib/catalog/types";

export function generateStaticParams() {
  return getProductParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category, slug } = await params;
  const p = getProduct(category, slug);
  if (!p) return { title: "Service" };
  return { title: `${p.name} — ${p.tagline}`, description: p.description };
}

function cadenceSuffix(c: Package["cadence"]) {
  return c === "monthly" ? "/mo" : c === "yearly" ? "/yr" : "";
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const product = getProduct(category, slug);
  const cat = getCategory(category);
  if (!product || !cat) notFound();

  const soon = product.availability === "coming_soon";
  const related = getProductsByCategory(category).filter((p) => p.slug !== slug).slice(0, 3);
  // The website is built in the builder. Nothing else can be ordered yet.
  const startHref = "/build";
  const interestHref = `/contact?about=${encodeURIComponent(product.name)}`;
  // Services delivered by the team are ordered by request: scope confirmed first, then a payment link.
  const byRequest = !soon && product.orderBy === "request";
  const orderHref = (pkg?: string) => `/contact?order=${encodeURIComponent(pkg ? `${product.name}: ${pkg}` : product.name)}`;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="container relative py-14 md:py-16">
          <nav className="mb-5 text-sm text-white/60">
            <Link href="/marketplace" className="hover:text-white">Marketplace</Link>
            <span className="mx-2">/</span>
            <Link href={`/marketplace/${cat.slug}`} className="hover:text-white">{cat.name}</Link>
            <span className="mx-2">/</span>
            <span className="text-white/80">{product.name}</span>
          </nav>
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-12 items-center justify-center rounded-xl bg-white/10 text-gold">
                  <Icon name={product.icon} className="size-6" />
                </span>
                {product.popular && !soon && (
                  <span className="rounded-full bg-gold px-3 py-0.5 text-[11px] font-bold text-navy">Popular</span>
                )}
                {soon && (
                  <span className="rounded-full bg-white/10 px-3 py-0.5 text-[11px] font-bold text-white/80">
                    Coming soon
                  </span>
                )}
              </div>
              <h1 className="mt-4 text-3xl text-white md:text-5xl">{product.name}</h1>
              <p className="mt-3 text-lg text-white/75">{product.description}</p>
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/70">
                <span className="inline-flex items-center gap-2"><Clock className="size-4 text-gold" /> {product.deliveryEstimate}</span>
                <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-gold" /> Clear scope before you pay</span>
              </div>
            </div>
            <div className="shrink-0 rounded-2xl border border-white/15 bg-white/5 p-6 text-center">
              <p className="text-sm text-white/70">{soon ? "Coming soon · planned from" : product.quote ? "Priced for you" : "From"}</p>
              <p className="font-display text-4xl font-extrabold text-white">
                {product.quote ? <span className="text-2xl">Price on request</span> : formatUSD(product.startingPrice)}
                {!product.quote && <span className="text-base font-medium text-white/70">{cadenceSuffix(product.startingCadence)}</span>}
              </p>
              <Button asChild className="mt-4 w-full" size="lg" variant={soon ? "outline-light" : "default"}>
                <Link href={soon ? interestHref : byRequest ? orderHref() : startHref}>{soon ? "Tell me when it's ready" : byRequest ? "Order now" : "Get started"} <ArrowRight className="size-5" /></Link>
              </Button>
              {byRequest && <p className="mt-3 max-w-[15rem] text-xs text-white/60">You send a request, we confirm the details and send a secure payment link.</p>}
              {soon && <p className="mt-3 max-w-[15rem] text-xs text-white/60">Not on sale yet. Today you can build your $50 website.</p>}
            </div>
          </div>
        </div>
        <div className="rule-brand" />
      </section>

      {/* Packages */}
      <Section tone="light">
        <SectionHeading align="left" title={soon ? "Planned packages" : "Choose a package"} />
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {product.packages.map((pkg) => (
            <div
              key={pkg.id}
              className={`relative flex flex-col rounded-2xl border bg-white p-6 ${
                pkg.highlight ? "border-violet shadow-lg shadow-violet/10" : "border-border"
              }`}
            >
              {pkg.highlight && !soon && !pkg.soon && (
                <span className="absolute -top-3 left-6 rounded-full bg-violet px-3 py-0.5 text-[11px] font-bold text-white">
                  {byRequest ? "Recommended" : "Available now"}
                </span>
              )}
              {(soon || pkg.soon) && (
                <span className="absolute -top-3 left-6 rounded-full bg-neutral-200 px-3 py-0.5 text-[11px] font-bold text-neutral-600">
                  Coming soon
                </span>
              )}
              {!soon && pkg.enquiry && (
                <span className="absolute -top-3 left-6 rounded-full bg-navy px-3 py-0.5 text-[11px] font-bold text-white">
                  Automated: coming soon
                </span>
              )}
              <h3 className="text-lg text-navy">{pkg.name}</h3>
              <p className="mt-2 font-display text-3xl font-extrabold text-navy">
                {pkg.quote ? <span className="text-xl">Price on request</span> : formatUSD(pkg.price)}
                {!pkg.quote && <span className="ml-1 text-sm font-medium text-muted-foreground">{pkg.unit ?? pkg.cadence}</span>}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{pkg.summary}</p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-violet">
                <Clock className="size-3.5" /> {pkg.deliveryEstimate}
              </p>
              <ul className="mt-4 flex-1 space-y-2.5">
                {pkg.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-navy">
                    <Check className="mt-0.5 size-4 shrink-0 text-violet" /> {f}
                  </li>
                ))}
              </ul>
              {soon || pkg.soon ? (
                <p className="mt-5 rounded-full border border-dashed border-neutral-300 py-2.5 text-center text-sm font-semibold text-neutral-500">Coming soon</p>
              ) : pkg.enquiry ? (
                <>
                  <Button asChild className="mt-5 w-full" variant="outline">
                    <Link href={`/contact?order=${encodeURIComponent(`${pkg.name} (custom build)`)}`}>Enquire</Link>
                  </Button>
                  <p className="mt-2 text-center text-xs text-muted-foreground">Built to order by our team today.</p>
                </>
              ) : byRequest ? (
                <Button asChild className="mt-5 w-full" variant={pkg.highlight ? "default" : "outline"}>
                  <Link href={orderHref(pkg.name)}>{pkg.quote ? "Ask for a price" : "Order"}</Link>
                </Button>
              ) : (
                <Button asChild className="mt-5 w-full">
                  <Link href={startHref}>Build my website</Link>
                </Button>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* What's included / excluded */}
      <Section tone="soft">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-white p-6">
            <h3 className="font-semibold text-navy">What&apos;s included</h3>
            <ul className="mt-4 space-y-2.5">
              {product.included.map((i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-navy">
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-violet/10 text-violet">
                    <Check className="size-3.5" />
                  </span>
                  {i}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-white p-6">
            <h3 className="font-semibold text-navy">Not included</h3>
            <ul className="mt-4 space-y-2.5">
              {product.excluded.map((i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                    <X className="size-3.5" />
                  </span>
                  {i}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Add-ons + recurring */}
        {(product.addOns?.length || product.recurring?.length) && (
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {product.addOns?.length ? (
              <div className="rounded-2xl border border-border bg-white p-6">
                <h3 className="font-semibold text-navy">Optional add-ons</h3>
                <ul className="mt-4 space-y-3">
                  {product.addOns.map((a) => (
                    <li key={a.name} className="flex items-start justify-between gap-3 text-sm">
                      <div>
                        <p className="font-medium text-navy">{a.name}</p>
                        <p className="text-muted-foreground">{a.note}</p>
                      </div>
                      {typeof a.price === "number" && (
                        <span className="shrink-0 font-semibold text-navy">
                          {formatUSD(a.price)}{a.cadence ? cadenceSuffix(a.cadence) : ""}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {product.recurring?.length ? (
              <div className="rounded-2xl border border-border bg-white p-6">
                <h3 className="flex items-center gap-2 font-semibold text-navy">
                  <RefreshCw className="size-4 text-violet" /> Recurring costs
                </h3>
                <ul className="mt-4 space-y-3">
                  {product.recurring.map((r) => (
                    <li key={r.name} className="flex items-start justify-between gap-3 text-sm">
                      <div>
                        <p className="font-medium text-navy">{r.name}</p>
                        {r.note && <p className="text-muted-foreground">{r.note}</p>}
                      </div>
                      <span className="shrink-0 font-semibold text-navy">
                        {formatUSD(r.price)}{cadenceSuffix(r.cadence)}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-muted-foreground">Shown before you buy — never charged by surprise.</p>
              </div>
            ) : null}
          </div>
        )}

        {/* Eligibility + refund */}
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {product.eligibility && (
            <div className="flex items-start gap-3 rounded-2xl border border-border bg-white p-5 text-sm text-muted-foreground">
              <Info className="mt-0.5 size-5 shrink-0 text-violet" />
              <span><strong className="font-semibold text-navy">Good to know:</strong> {product.eligibility}</span>
            </div>
          )}
          {product.refund && (
            <div className="flex items-start gap-3 rounded-2xl border border-border bg-white p-5 text-sm text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-violet" />
              <span><strong className="font-semibold text-navy">Refunds:</strong> {product.refund}</span>
            </div>
          )}
        </div>
      </Section>

      {/* FAQ */}
      {product.faqs?.length ? (
        <Section tone="light">
          <SectionHeading align="left" title="Questions" />
          <div className="mt-6 max-w-3xl">
            <FaqAccordion items={product.faqs} />
          </div>
        </Section>
      ) : null}

      {/* Related */}
      {related.length > 0 && (
        <Section tone="soft" className="py-12 md:py-14">
          <SectionHeading align="left" title={`More in ${cat.name}`} />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </Section>
      )}

      <CtaBand />
    </>
  );
}
