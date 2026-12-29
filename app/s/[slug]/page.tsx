import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteRenderer } from "@/components/generator/site-renderer";
import { getPublishedSiteRow } from "@/lib/db/records";
import { addYears, hostingStatus } from "@/lib/portal/features";

/**
 * The public, live customer site: start50.co/s/<slug>. Served standalone (no Start50
 * marketing chrome — it uses only the root layout), rendered from the published site
 * stored in Supabase. This is the "go live" half of the product: after a customer pays,
 * their site is published here and they get this shareable URL.
 */

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const row = await getPublishedSiteRow(slug);
  const site = row?.site;
  if (!row || !site) return { title: "Site not found" };
  if (row.status === "live" && hostingStatus(row.paidThrough ?? addYears(row.createdAt, 1)).state === "offline") {
    return { title: site.businessName, robots: { index: false } };
  }
  return {
    title: site.seo?.title || site.businessName,
    description: site.seo?.description,
    robots: { index: true, follow: true },
  };
}

export default async function PublishedSitePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const row = await getPublishedSiteRow(slug);
  if (!row) notFound();
  const { site } = row;
  // A paid site whose hosting was not renewed stays up for the grace period, then goes
  // offline until it is renewed. Its content is kept. Unpaid previews have no hosting term.
  if (row.status === "live" && hostingStatus(row.paidThrough ?? addYears(row.createdAt, 1)).state === "offline") {
    return <SiteOffline name={site.businessName} />;
  }
  return <SiteRenderer site={site} design={site.design} />;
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
