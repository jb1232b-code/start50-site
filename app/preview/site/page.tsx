import type { Metadata } from "next";
import { SiteRenderer } from "@/components/generator/site-renderer";
import { sampleSite } from "@/lib/generator/sample-site";

export const metadata: Metadata = {
  title: "Generated site preview · Start50",
  robots: { index: false, follow: false },
};

/**
 * Dev/preview route: shows what the auto-builder outputs, rendered from a sample
 * GeneratedSite. No AI or DB involved yet — this proves the template + schema.
 * Later, `<slug>.start50.app` renders the same component from real DB content.
 */
export default function GeneratedSitePreviewPage() {
  return <SiteRenderer site={sampleSite} />;
}
