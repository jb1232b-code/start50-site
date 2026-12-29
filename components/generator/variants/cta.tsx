"use client";

import { siteHref } from "@/components/generator/site-runtime";
import type { FC } from "react";
import type { SiteSection } from "@/lib/generator/site-schema";
import { MA, Reveal, heading, GRADIENT, ArrowRight, CtaBand } from "@/components/generator/templates/shared";
import type { SiteVariantProps } from "./tokens";
import { padY, hairline } from "./tokens";

type Cta = Extract<SiteSection, { kind: "cta" }>;
type P = SiteVariantProps<Cta>;

function Button({ section, ctx, light }: { section: Cta; ctx: P["ctx"]; light?: boolean }) {
  return (
    <MA href={siteHref(ctx.onNavigate, section.ctaHref)} onClick={(e: React.MouseEvent) => { if (section.ctaHref.startsWith("/")) { e.preventDefault(); ctx.onNavigate(section.ctaHref); } }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} className="inline-flex items-center gap-2 px-9 py-4 font-semibold" style={light ? { background: "#fff", color: "var(--s50-primary)", borderRadius: "var(--s50-radius)" } : { background: GRADIENT, color: "#fff", borderRadius: "var(--s50-radius)" }}>
      {section.ctaLabel} <ArrowRight size={18} />
    </MA>
  );
}

/** cta-band — full gradient band (shared component). */
const CtaBandV: FC<P> = ({ section, ctx }) => <CtaBand section={section} onNavigate={ctx.onNavigate} />;

/** cta-split — headline left, button right, on a tinted panel. */
const CtaSplit: FC<P> = ({ section, ctx }) => (
  <section className={`px-6 ${padY(ctx.density)}`}>
    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-8 py-12 md:flex-row md:py-14" style={{ borderRadius: "var(--s50-radius)", background: "color-mix(in srgb, var(--s50-primary) 10%, var(--s50-bg))", border: `1px solid ${hairline}` }}>
      <Reveal><h2 className="max-w-xl text-3xl font-bold md:text-4xl" style={heading}>{section.headline}</h2></Reveal>
      <Reveal delay={0.08}><Button section={section} ctx={ctx} /></Reveal>
    </div>
  </section>
);

/** cta-minimal — a quiet centered line + link (great for minimal/luxe). */
const CtaMinimal: FC<P> = ({ section, ctx }) => (
  <section className={`px-6 ${padY(ctx.density)} text-center`}>
    <Reveal><h2 className="mx-auto max-w-2xl text-3xl font-bold md:text-5xl" style={heading}>{section.headline}</h2></Reveal>
    <Reveal delay={0.08}>
      <a href={siteHref(ctx.onNavigate, section.ctaHref)} onClick={(e) => { if (section.ctaHref.startsWith("/")) { e.preventDefault(); ctx.onNavigate(section.ctaHref); } }} className="mt-7 inline-flex items-center gap-2 border-b-2 pb-1 text-lg font-semibold" style={{ borderColor: "var(--s50-primary)", color: "var(--s50-primary)" }}>
        {section.ctaLabel} <ArrowRight size={18} />
      </a>
    </Reveal>
  </section>
);

export const CTA_VARIANTS: Record<string, FC<P>> = {
  "cta-band": CtaBandV,
  "cta-split": CtaSplit,
  "cta-minimal": CtaMinimal,
};
