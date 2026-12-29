"use client";

import { SocialBand } from "@/components/generator/social-band";
import { useEffect, useMemo, useState } from "react";
import { SiteRuntimeProvider, type Navigate } from "@/components/generator/site-runtime";
import type { GeneratedSite, GeneratedPage, DesignSpec } from "@/lib/generator/site-schema";
import { MMain } from "@/components/generator/templates/shared";
import { resolveDesign } from "@/lib/generator/design-director";
import { getPersonality } from "@/lib/generator/personalities";
import {
  sectionVariantComponent, navVariantComponent, footerVariantComponent,
} from "@/components/generator/variants";
import { personalityVars, toneOf, type VariantCtx } from "@/components/generator/variants/tokens";
import { resolveHeroBg } from "@/lib/generator/image-router";
import { MagazineLayout } from "@/components/generator/archetypes/magazine";
import { Immersive } from "@/components/generator/archetypes/immersive";
import { SideRail } from "@/components/generator/archetypes/siderail";
import { GalleryFirst } from "@/components/generator/archetypes/gallery";

/**
 * Renders a GeneratedSite by COMPOSING layout variants under a design personality.
 *
 * The structure comes from the site's DesignSpec (chosen by the Design Director):
 * which nav, footer and per-section-kind variant to use. The visual language comes
 * from the personality's CSS-variable tokens. Two sites with different specs render
 * genuinely different layouts over the same data — the thing that ends the sameness.
 *
 * Pass an explicit `design` (the builder does, so its look-switcher and layout
 * shuffle drive the render); otherwise `personality` optionally overrides the
 * stored one; legacy sites with no DesignSpec get one derived from their slug.
 */
export function SiteRenderer({ site, design: designProp, personality, basePath, initialPath }: {
  site: GeneratedSite; design?: DesignSpec; personality?: string;
  /** Set for a PUBLISHED site: the address prefix its pages live under ("/s/my-site", or "" on its own domain). */
  basePath?: string;
  /** The page to show first (from the address). */
  initialPath?: string;
}) {
  const design = useMemo(
    () => designProp ?? resolveDesign(site, personality ? { personality } : undefined),
    [site, designProp, personality],
  );
  const pers = getPersonality(design.personality);

  const published = basePath !== undefined;
  const [path, setPath] = useState(initialPath ?? site.pages[0]?.path ?? "/");
  const page: GeneratedPage = site.pages.find((p) => p.path === path) ?? site.pages[0];

  // Published: the address decides the page, on first load and on back / forward.
  useEffect(() => { if (initialPath) setPath(initialPath); }, [initialPath]);
  useEffect(() => {
    if (!published) return;
    const onPop = () => {
      const here = window.location.pathname;
      const rel = (basePath && here.startsWith(basePath) ? here.slice(basePath.length) : here) || "/";
      if (site.pages.some((p) => p.path === rel)) setPath(rel);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [published, basePath, site.pages]);
  useEffect(() => {
    if (!published) return;
    const home = path === (site.pages[0]?.path ?? "/");
    document.title = home ? site.seo?.title || site.businessName : `${page.title} | ${site.businessName}`;
  }, [published, path, page.title, site.pages, site.seo?.title, site.businessName]);

  // Switching page is instant (the whole site is already loaded). On a published site the
  // address changes too, so every page can be linked, bookmarked, refreshed and indexed.
  const onNavigate = useMemo<Navigate>(() => Object.assign((href: string) => {
    if (!href.startsWith("/")) return;
    if (site.pages.some((p) => p.path === href)) {
      setPath(href);
      if (basePath !== undefined) {
        const target = href === "/" ? basePath || "/" : basePath + href;
        if (window.location.pathname !== target) window.history.pushState(null, "", target);
      }
    }
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }, { base: basePath }), [site.pages, basePath]);
  const runtime = useMemo(() => ({ slug: published ? site.publicSlug : undefined, page: path }), [published, site.publicSlug, path]);

  const ctx: VariantCtx = { personality: pers, density: design.layout.density, tone: toneOf(pers, site.palette), onNavigate };

  // Whole-page architecture. Each named archetype owns its own nav + composition +
  // footer — a fundamentally different page language, not a recolour. "classic" is
  // the stacked variant-composition render below.
  const archetype = design.layout.archetype ?? "classic";
  if (archetype !== "classic") {
    const Archetype =
      archetype === "magazine" ? MagazineLayout
      : archetype === "immersive" ? Immersive
      : archetype === "siderail" ? SideRail
      : archetype === "gallery" ? GalleryFirst
      : null;
    if (Archetype) {
      return (
        <SiteRuntimeProvider value={runtime}>
          <div style={personalityVars(pers, site.theme, site.palette)}>
            <Archetype site={site} page={page} ctx={ctx} />
          </div>
        </SiteRuntimeProvider>
      );
    }
  }

  const Nav = navVariantComponent(design.layout.nav);
  const Footer = footerVariantComponent(design.layout.footer);

  // Branded backdrop (image-router library): a generated abstract field behind the
  // top of the page. It shows through transparent heroes (centered/split) and sits
  // under opaque ones. Opacity is tuned per surface so it never hurts text contrast
  // — faint for bright/saturated fields, stronger for dark looks whose glow is the point.
  // The per-look backdrop artwork is tuned to that look's own surface; under a chosen colour
  // theme it would fight the new background, so the theme's own wash is used instead.
  const heroBg = site.palette ? null : resolveHeroBg(pers.key);
  const bgOpacity = pers.imagery === "bright" ? 0.32 : pers.surface === "dark" ? 0.9 : 0.5;

  return (
    <SiteRuntimeProvider value={runtime}>
    <div className="relative" style={personalityVars(pers, site.theme, site.palette)}>
      {heroBg && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-screen bg-cover bg-top bg-no-repeat"
          style={{
            backgroundImage: `url(${heroBg})`,
            opacity: bgOpacity,
            WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 45%, transparent 85%)",
            maskImage: "linear-gradient(to bottom, #000 0%, #000 45%, transparent 85%)",
          }}
        />
      )}
      <div className="relative z-10">
        <Nav site={site} path={path} ctx={ctx} />
        <MMain key={path} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          {page.sections.map((section, i) => {
            const Variant = sectionVariantComponent(section.kind, design.layout.sectionVariants[section.kind]);
            return <Variant key={i} section={section} site={site} ctx={ctx} />;
          })}
        </MMain>
        <SocialBand site={site} />
        <Footer site={site} ctx={ctx} />
      </div>
    </div>
    </SiteRuntimeProvider>
  );
}
