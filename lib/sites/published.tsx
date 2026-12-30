import "server-only";
import type { Metadata } from "next";
import { SiteRenderer } from "@/components/generator/site-renderer";
import { getPublishedSiteRow } from "@/lib/db/records";
import { liveDomainsForSlug } from "@/lib/domains/store";
import { addYears, hostingStatus } from "@/lib/portal/features";
import { SITE_ORIGIN } from "@/lib/site-origin";

/* One published customer page, wherever it is served: at start50.co/s/<slug>/… or at the
   owner's own domain. Both routes use these three functions so they can never drift apart. */

export async function loadPublishedPage(slug: string, path: string[] | undefined) {
  const pagePath = `/${(path ?? []).join("/")}`;
  const row = await getPublishedSiteRow(slug);
  const page = row?.site.pages.find((p) => p.path === pagePath);
  if (!row || !page) return null;
  // A paid site whose hosting was not renewed stays up for the grace period, then goes
  // offline until it is renewed. Its content is kept. Unpaid previews have no hosting term.
  const offline = row.status === "live" && hostingStatus(row.paidThrough ?? addYears(row.createdAt, 1)).state === "offline";
  return { slug, pagePath, page, site: row.site, status: row.status, offline };
}
export type PublishedPage = NonNullable<Awaited<ReturnType<typeof loadPublishedPage>>>;

export async function publishedMetadata(found: PublishedPage | null): Promise<Metadata> {
  if (!found) return { title: "Site not found" };
  const { site, page, pagePath, slug } = found;
  const home = pagePath === (site.pages[0]?.path ?? "/");
  // A site with its own domain has ONE main address, so search engines do not see two copies.
  const [domain] = await liveDomainsForSlug(slug).catch(() => [] as string[]);
  const base = domain ? `https://${domain}` : `${SITE_ORIGIN}/s/${slug}`;
  return {
    // absolute: the customer's own title, without the Start50 suffix the marketing pages carry
    title: { absolute: home ? site.seo?.title || site.businessName : `${page.title} | ${site.businessName}` },
    description: site.seo?.description,
    alternates: { canonical: `${base}${pagePath === "/" ? (domain ? "/" : "") : pagePath}` },
    // Only a paid, online site belongs in search results: not an unpaid preview, not an offline site.
    robots: found.status === "live" && !found.offline ? { index: true, follow: true } : { index: false },
  };
}

export function PublishedView({ found, basePath }: { found: PublishedPage; basePath: string }) {
  if (found.offline) return <SiteOffline name={found.site.businessName} />;
  return <SiteRenderer site={found.site} design={found.site.design} basePath={basePath} initialPath={found.pagePath} />;
}

function SiteOffline({ name }: { name: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-6 text-center">
      <div className="max-w-md">
        <h1 className="text-2xl font-bold text-neutral-900">{name}</h1>
        <p className="mt-3 text-neutral-600">This website is offline at the moment.</p>
        <p className="mt-6 text-sm text-neutral-500">
          Is this your website? <a href={`${SITE_ORIGIN}/portal`} className="font-semibold underline">Sign in to your dashboard</a> to renew
          the hosting and bring it back online. Nothing has been deleted.
        </p>
      </div>
    </main>
  );
}
