import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteRenderer } from "@/components/generator/site-renderer";
import { getPublishedSiteRow } from "@/lib/db/records";
import { addYears, hostingStatus } from "@/lib/portal/features";
import { SITE_ORIGIN } from "@/lib/site-origin";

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

async function load(params: Promise<Params>) {
  const { slug, path } = await params;
  const pagePath = `/${(path ?? []).join("/")}`;
  const row = await getPublishedSiteRow(slug);
  const page = row?.site.pages.find((p) => p.path === pagePath);
  if (!row || !page) return null;
  // A paid site whose hosting was not renewed stays up for the grace period, then goes
  // offline until it is renewed. Its content is kept. Unpaid previews have no hosting term.
  const offline = row.status === "live" && hostingStatus(row.paidThrough ?? addYears(row.createdAt, 1)).state === "offline";
  return { slug, pagePath, page, site: row.site, status: row.status, offline };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const found = await load(params);
  if (!found) return { title: "Site not found" };
  const { site, page, pagePath, slug } = found;
  const home = pagePath === (site.pages[0]?.path ?? "/");
  return {
    // absolute: the customer's own title, without the Start50 suffix the marketing pages carry
    title: { absolute: home ? site.seo?.title || site.businessName : `${page.title} | ${site.businessName}` },
    description: site.seo?.description,
    alternates: { canonical: `${SITE_ORIGIN}/s/${slug}${pagePath === "/" ? "" : pagePath}` },
    // Only a paid, online site belongs in search results: not an unpaid preview, not an offline site.
    robots: found.status === "live" && !found.offline ? { index: true, follow: true } : { index: false },
  };
}

export default async function PublishedSitePage({ params }: { params: Promise<Params> }) {
  const found = await load(params);
  if (!found) notFound();
  if (found.offline) return <SiteOffline name={found.site.businessName} />;
  return <SiteRenderer site={found.site} design={found.site.design} basePath={`/s/${found.slug}`} initialPath={found.pagePath} />;
}

function SiteOffline({ name }: { name: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-6 text-center">
      <div className="max-w-md">
        <h1 className="text-2xl font-bold text-neutral-900">{name}</h1>
        <p className="mt-3 text-neutral-600">This website is offline at the moment.</p>
        <p className="mt-6 text-sm text-neutral-500">
          Is this your website? <a href="/portal" className="font-semibold underline">Sign in to your dashboard</a> to renew
          the hosting and bring it back online. Nothing has been deleted.
        </p>
      </div>
    </main>
  );
}
