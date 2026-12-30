import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadPublishedPage, publishedMetadata, PublishedView } from "@/lib/sites/published";

/**
 * The public, live customer site: start50.co/s/<slug>, with every page of the site at its
 * own address (/s/<slug>/services, /s/<slug>/contact …).
 *
 * Pages are rendered once and then served from the edge cache close to the visitor, instead
 * of being rebuilt from the database on every visit. A page is refreshed the moment its
 * owner publishes a change (refreshPublishedSite) and otherwise at most every ten minutes,
 * which is also how quickly a lapsed or renewed hosting term takes effect.
 */
export const revalidate = 600;
export const dynamicParams = true;
export async function generateStaticParams() {
  return []; // nothing at build time: each page is cached the first time it is visited
}

type Params = { slug: string; path?: string[] };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug, path } = await params;
  return publishedMetadata(await loadPublishedPage(slug, path));
}

export default async function PublishedSitePage({ params }: { params: Promise<Params> }) {
  const { slug, path } = await params;
  const found = await loadPublishedPage(slug, path);
  if (!found) notFound();
  return <PublishedView found={found} basePath={`/s/${slug}`} />;
}
