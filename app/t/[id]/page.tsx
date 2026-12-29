import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTemplate, LAYOUT_LABEL } from "@/lib/catalog/templates";
import { getSampleSite } from "@/lib/db/records";
import { deriveDesign, sectionKindsOf } from "@/lib/generator/design-director";
import { PERSONALITIES, type PersonalityKey } from "@/lib/generator/personalities";
import { SiteRenderer } from "@/components/generator/site-renderer";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }>; searchParams: Promise<{ frame?: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = getTemplate(decodeURIComponent((await params).id));
  return t
    ? { title: `${t.name} — ${t.industryLabel} website template · Start50`, description: `Preview the ${t.name} template for ${t.industryLabel.toLowerCase()} businesses and make it yours in minutes.` }
    : { title: "Template · Start50" };
}

/**
 * Live demo of one template: the industry's stored sample site rendered under the template's
 * look, layout and arrangement. No AI call — it is the same renderer a customer's site uses.
 * `?frame=1` hides the bar (used when capturing the gallery screenshot).
 */
export default async function TemplateDemoPage({ params, searchParams }: Params) {
  const t = getTemplate(decodeURIComponent((await params).id));
  if (!t) notFound();
  const site = await getSampleSite(t.industry);
  if (!site) notFound();
  const frame = (await searchParams).frame === "1";
  const design = deriveDesign({
    slug: t.seed, industryId: t.industry, personality: t.look, archetype: t.layout,
    sectionKinds: sectionKindsOf(site), lockSeed: t.seed,
  });
  const look = PERSONALITIES[t.look as PersonalityKey]?.name ?? t.look;

  return (
    <>
      {!frame && (
        <div className="sticky top-0 z-50 flex flex-wrap items-center gap-3 border-b border-neutral-200 bg-white/95 px-4 py-2.5 backdrop-blur">
          <Link href="/templates" className="text-sm font-semibold text-violet hover:underline">← All templates</Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-navy">{t.name} <span className="font-normal text-neutral-500">· {t.industryLabel}</span></p>
            <p className="text-xs text-neutral-500">{look} look · {LAYOUT_LABEL[t.layout] ?? t.layout} layout · sample content</p>
          </div>
          <Link href={`/build?template=${encodeURIComponent(t.id)}`} className="ml-auto rounded-full bg-gold px-5 py-2 text-sm font-bold text-navy transition hover:brightness-105">
            Use this template →
          </Link>
        </div>
      )}
      <SiteRenderer site={site} design={design} />
    </>
  );
}
