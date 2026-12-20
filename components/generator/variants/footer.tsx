"use client";

import type { FC } from "react";
import type { GeneratedSite } from "@/lib/generator/site-schema";
import { heading, GRADIENT } from "@/components/generator/templates/shared";
import type { VariantCtx } from "./tokens";
import { hairline } from "./tokens";

export type FooterProps = { site: GeneratedSite; ctx: VariantCtx };

function Brandmark({ site, className }: { site: GeneratedSite; className?: string }) {
  return <p className={`bg-clip-text font-bold text-transparent ${className ?? "text-2xl"}`} style={{ ...heading, backgroundImage: GRADIENT }}>{site.businessName}</p>;
}

/** ft-centered — brand, centered nav, socials, tagline. */
const FtCentered: FC<FooterProps> = ({ site, ctx }) => (
  <footer className="px-6 py-16 text-center" style={{ borderTop: `1px solid ${hairline}` }}>
    <Brandmark site={site} />
    <nav className="mt-6 flex flex-wrap justify-center gap-6 text-sm">
      {site.nav.map((n, i) => <button key={i} onClick={() => ctx.onNavigate(n.href)} className="opacity-65 transition hover:opacity-100">{n.label}</button>)}
    </nav>
    {site.footer.socials.length > 0 && (
      <div className="mt-5 flex justify-center gap-5 text-sm">
        {site.footer.socials.map((s, i) => <a key={i} href={s.url} className="opacity-55 transition hover:opacity-100">{s.platform}</a>)}
      </div>
    )}
    {site.footer.text && <p className="mt-6 text-sm opacity-50">{site.footer.text}</p>}
  </footer>
);

/** ft-columns — brand block left, nav + socials in columns right. */
const FtColumns: FC<FooterProps> = ({ site, ctx }) => (
  <footer className="px-6 py-16" style={{ borderTop: `1px solid ${hairline}` }}>
    <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
      <div>
        <Brandmark site={site} />
        {site.footer.text && <p className="mt-4 max-w-xs text-sm opacity-60">{site.footer.text}</p>}
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest opacity-50">Explore</p>
        <nav className="mt-4 flex flex-col gap-2 text-sm">
          {site.nav.map((n, i) => <button key={i} onClick={() => ctx.onNavigate(n.href)} className="text-left opacity-70 transition hover:opacity-100">{n.label}</button>)}
        </nav>
      </div>
      <div>
        {site.footer.socials.length > 0 && <>
          <p className="text-xs font-semibold uppercase tracking-widest opacity-50">Follow</p>
          <div className="mt-4 flex flex-col gap-2 text-sm">
            {site.footer.socials.map((s, i) => <a key={i} href={s.url} className="opacity-70 transition hover:opacity-100">{s.platform}</a>)}
          </div>
        </>}
      </div>
    </div>
  </footer>
);

/** ft-minimal — one quiet line: brand · links. */
const FtMinimal: FC<FooterProps> = ({ site, ctx }) => (
  <footer className="px-6 py-10" style={{ borderTop: `1px solid ${hairline}` }}>
    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm md:flex-row">
      <Brandmark site={site} className="text-lg" />
      <nav className="flex flex-wrap justify-center gap-5">
        {site.nav.map((n, i) => <button key={i} onClick={() => ctx.onNavigate(n.href)} className="opacity-60 transition hover:opacity-100">{n.label}</button>)}
      </nav>
      {site.footer.text && <p className="opacity-45">{site.footer.text}</p>}
    </div>
  </footer>
);

export const FOOTER_VARIANTS: Record<string, FC<FooterProps>> = {
  "ft-centered": FtCentered,
  "ft-columns": FtColumns,
  "ft-minimal": FtMinimal,
};
