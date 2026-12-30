import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { slugForHost } from "@/lib/domains/store";
import { loadPublishedPage, publishedMetadata, PublishedView } from "@/lib/sites/published";

/**
 * A customer's website on the customer's own domain.
 *
 * Nobody types this address. A visit to olivetable.com/menu arrives at this app (the domain
 * is attached to the same hosting project) and next.config.mjs quietly maps it to
 * /d/olivetable.com/menu. The visitor's address bar keeps showing their domain. Pages are
 * cached and refreshed exactly like the /s/<slug> pages.
 *
 * A domain that is not registered to a website here shows "not found", so pointing some
 * other domain at this app reveals nothing.
 */
export const revalidate = 600;
export const dynamicParams = true;
export async function generateStaticParams() {
  return [];
}

type Params = { host: string; path?: string[] };

async function load(params: Promise<Params>) {
  const { host, path } = await params;
  const slug = await slugForHost(host);
  return slug ? loadPublishedPage(slug, path) : null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  return publishedMetadata(await load(params));
}

export default async function DomainSitePage({ params }: { params: Promise<Params> }) {
  const found = await load(params);
  if (!found) notFound();
  return <PublishedView found={found} basePath="" />;
}
