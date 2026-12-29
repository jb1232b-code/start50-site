"use client";

import { siteHref } from "@/components/generator/site-runtime";
import type { FC } from "react";
import type { GeneratedSite } from "@/lib/generator/site-schema";
import { MSpan, heading, GRADIENT, Logo, ArrowRight } from "@/components/generator/templates/shared";
import type { VariantCtx } from "./tokens";
import { hairline } from "./tokens";

/** Header (nav) variants. Each renders the SAME site.nav in a different composition. */
export type NavProps = { site: GeneratedSite; path: string; ctx: VariantCtx };

function Wordmark({ site }: { site: GeneratedSite }) {
  return site.logo?.url ? (
    <Logo logo={site.logo} name={site.businessName} className="h-11 w-auto" />
  ) : (
    <span className="bg-clip-text text-xl font-bold text-transparent" style={{ ...heading, backgroundImage: GRADIENT }}>{site.businessName}</span>
  );
}

const shell = "sticky top-0 z-30 backdrop-blur-md";
const shellBg = { background: "color-mix(in srgb, var(--s50-bg) 82%, transparent)", borderColor: hairline };

/** nav-standard — logo left, text links right, active underline. */
const NavStandard: FC<NavProps> = ({ site, path, ctx }) => (
  <header className={`${shell} border-b`} style={shellBg}>
    <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
      <a href={siteHref(ctx.onNavigate, "/")} onClick={(e) => { e.preventDefault(); ctx.onNavigate("/"); }} aria-label={site.businessName}><Wordmark site={site} /></a>
      <nav className="hidden gap-7 text-sm font-medium md:flex">
        {site.nav.map((n, i) => {
          const active = n.href === path;
          return (
            <a key={i} href={siteHref(ctx.onNavigate, n.href)} onClick={(e) => { e.preventDefault(); ctx.onNavigate(n.href); }} className="relative transition" style={{ color: active ? "var(--s50-primary)" : "color-mix(in srgb, var(--s50-text) 70%, transparent)" }}>
              {n.label}
              {active && <MSpan layoutId="nav-underline" className="absolute -bottom-1.5 left-0 right-0 h-0.5" style={{ background: GRADIENT }} />}
            </a>
          );
        })}
      </nav>
    </div>
  </header>
);

/** nav-centered — centered logo with links below (stacked, elegant). */
const NavCentered: FC<NavProps> = ({ site, path, ctx }) => (
  <header className={`${shell} border-b`} style={shellBg}>
    <div className="mx-auto max-w-6xl px-6 py-4 text-center">
      <a href={siteHref(ctx.onNavigate, "/")} onClick={(e) => { e.preventDefault(); ctx.onNavigate("/"); }} aria-label={site.businessName}><Wordmark site={site} /></a>
      <nav className="mt-3 hidden flex-wrap justify-center gap-7 text-sm font-medium md:flex">
        {site.nav.map((n, i) => (
          <a key={i} href={siteHref(ctx.onNavigate, n.href)} onClick={(e) => { e.preventDefault(); ctx.onNavigate(n.href); }} className="transition" style={{ color: n.href === path ? "var(--s50-primary)" : "color-mix(in srgb, var(--s50-text) 65%, transparent)" }}>{n.label}</a>
        ))}
      </nav>
    </div>
  </header>
);

/** nav-pill — logo left, links inside a rounded pill (energetic). */
const NavPill: FC<NavProps> = ({ site, path, ctx }) => (
  <header className={shell} style={{ background: "color-mix(in srgb, var(--s50-bg) 80%, transparent)" }}>
    <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
      <a href={siteHref(ctx.onNavigate, "/")} onClick={(e) => { e.preventDefault(); ctx.onNavigate("/"); }} aria-label={site.businessName}><Wordmark site={site} /></a>
      <nav className="hidden items-center gap-1 rounded-full p-1 text-sm font-semibold md:flex" style={{ background: "color-mix(in srgb, var(--s50-text) 6%, transparent)" }}>
        {site.nav.map((n, i) => {
          const active = n.href === path;
          return (
            <a key={i} href={siteHref(ctx.onNavigate, n.href)} onClick={(e) => { e.preventDefault(); ctx.onNavigate(n.href); }} className="rounded-full px-4 py-1.5 transition" style={active ? { background: GRADIENT, color: "#fff" } : { color: "color-mix(in srgb, var(--s50-text) 70%, transparent)" }}>{n.label}</a>
          );
        })}
      </nav>
    </div>
  </header>
);

/** nav-cta — logo left, links + a solid CTA button on the right. */
const NavCta: FC<NavProps> = ({ site, path, ctx }) => {
  const last = site.nav[site.nav.length - 1];
  const links = site.nav.slice(0, -1);
  return (
    <header className={`${shell} border-b`} style={shellBg}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a href={siteHref(ctx.onNavigate, "/")} onClick={(e) => { e.preventDefault(); ctx.onNavigate("/"); }} aria-label={site.businessName}><Wordmark site={site} /></a>
        <div className="hidden items-center gap-7 md:flex">
          <nav className="flex gap-7 text-sm font-medium">
            {links.map((n, i) => (
              <a key={i} href={siteHref(ctx.onNavigate, n.href)} onClick={(e) => { e.preventDefault(); ctx.onNavigate(n.href); }} className="transition" style={{ color: n.href === path ? "var(--s50-primary)" : "color-mix(in srgb, var(--s50-text) 70%, transparent)" }}>{n.label}</a>
            ))}
          </nav>
          {last && (
            <a href={siteHref(ctx.onNavigate, last.href)} onClick={(e) => { e.preventDefault(); ctx.onNavigate(last.href); }} className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white" style={{ background: GRADIENT, borderRadius: "var(--s50-radius)" }}>
              {last.label} <ArrowRight size={15} />
            </a>
          )}
        </div>
      </div>
    </header>
  );
};

export const NAV_VARIANTS: Record<string, FC<NavProps>> = {
  "nav-standard": NavStandard,
  "nav-centered": NavCentered,
  "nav-pill": NavPill,
  "nav-cta": NavCta,
};
