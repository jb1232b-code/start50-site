"use client";

import type { GeneratedSite } from "@/lib/generator/site-schema";
import { resolveSkin, getSkin, type SkinKey } from "./templates/registry";

/**
 * Renders a GeneratedSite in a chosen template (skin). Each skin is a full,
 * distinct look over the SAME data — see components/generator/templates/.
 * Pass `skin` to force one; otherwise the site's template picks the default.
 */
export function SiteRenderer({ site, skin }: { site: GeneratedSite; skin?: SkinKey }) {
  const { Component } = getSkin(resolveSkin(site, skin));
  return <Component site={site} />;
}
