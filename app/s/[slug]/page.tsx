import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteRenderer } from "@/components/generator/site-renderer";
import { getPublishedSite } from "@/lib/db/records";

/**
 * The public, live customer site: start50.co/s/<slug>. Served standalone (no Start50
 * marketing chrome — it uses only the root layout), rendered from the published site
 * stored in Supabase. This is the "go live" half of the product: after a customer pays,
 * their site is published here and they get this shareable URL.
 */

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const site = await getPublishedSite(slug);
  if (!site) return { title: "Site not found" };
  return {
    title: site.seo?.title || site.businessName,
    description: site.seo?.description,
    robots: { index: true, follow: true },
  };
}

export default async function PublishedSitePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await getPublishedSite(slug);
  if (!site) notFound();
  return <SiteRenderer site={site} design={site.design} />;
}
