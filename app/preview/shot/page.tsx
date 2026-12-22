"use client";

import { useEffect, useState } from "react";
import { runGenerate } from "@/lib/generator/actions";
import { SiteRenderer } from "@/components/generator/site-renderer";
import { deriveDesign, sectionKindsOf } from "@/lib/generator/design-director";
import { matchIndustry } from "@/lib/catalog/industries";
import type { GeneratedSite } from "@/lib/generator/site-schema";

/**
 * Dev-only, chrome-free render used to capture the /templates gallery previews.
 * Query params:
 *   industry   — the template name, e.g. "Restaurant & café" (same as the builder)
 *   archetype  — force a whole-page architecture (classic|magazine|immersive|siderail|gallery)
 *   personality— force a look (optional)
 *   colour     — brand colour hint (optional)
 *   idea       — override the default "A <industry> business" prompt (optional)
 *
 * When the site is ready the document title becomes "SHOT READY" and <body>
 * gets data-shot="ready" so a screenshot driver knows when to capture.
 */
export default function ShotPage() {
  const [site, setSite] = useState<GeneratedSite | null>(null);
  const [design, setDesign] = useState<ReturnType<typeof deriveDesign> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const industry = p.get("industry") ?? "Small business";
    const archetype = p.get("archetype") ?? undefined;
    const personality = p.get("personality") ?? undefined;
    const colour = p.get("colour") ?? undefined;
    const idea = p.get("idea") ?? `A ${industry.toLowerCase()} business`;
    const industryId = matchIndustry(industry).id;

    (async () => {
      const res = await runGenerate({ idea, industryId, colour: colour || undefined });
      if (!res.ok) {
        setError(res.error);
        document.title = "SHOT ERROR";
        return;
      }
      const d = deriveDesign({
        slug: res.site.slug,
        industryId: res.site.design?.industry.id ?? industryId,
        personality: personality ?? res.site.design?.personality,
        archetype: archetype ?? res.site.design?.layout.archetype,
        sectionKinds: sectionKindsOf(res.site),
      });
      setSite(res.site);
      setDesign(d);
    })();
  }, []);

  // Signal readiness once the DOM has painted the site.
  useEffect(() => {
    if (site && design) {
      const t = setTimeout(() => {
        document.body.dataset.shot = "ready";
        document.title = "SHOT READY";
      }, 1200); // let images/fonts settle
      return () => clearTimeout(t);
    }
  }, [site, design]);

  if (error) {
    return <div style={{ padding: 40, fontFamily: "monospace", color: "#b00" }}>Generation failed: {error}</div>;
  }
  if (!site || !design) {
    return <div style={{ padding: 40, fontFamily: "monospace", color: "#888" }}>Building…</div>;
  }
  return <SiteRenderer site={site} design={design} />;
}
