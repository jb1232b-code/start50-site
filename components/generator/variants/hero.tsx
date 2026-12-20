"use client";

import type { FC } from "react";
import type { SiteSection } from "@/lib/generator/site-schema";
import {
  MDiv, MH1, MP, EASE, heading, GRADIENT, photoStyle,
  HeroOverlays, Eyebrow, Cta,
} from "@/components/generator/templates/shared";
import type { SiteVariantProps } from "./tokens";

type Hero = Extract<SiteSection, { kind: "hero" }>;
type P = SiteVariantProps<Hero>;

function Actions({ section, site, ctx }: P) {
  return (
    <MDiv className="mt-9 flex flex-wrap gap-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.4, ease: EASE }}>
      <Cta label={section.ctaLabel} href={section.ctaHref} onNavigate={ctx.onNavigate} />
      {site.nav[1] && <Cta label={site.nav[1].label} href={site.nav[1].href} onNavigate={ctx.onNavigate} variant="ghost" />}
    </MDiv>
  );
}

/** hero-fullbleed — full-bleed photo, overlay, left-aligned white text. */
const HeroFullbleed: FC<P> = (p) => (
  <section className="relative flex min-h-[90vh] items-center overflow-hidden">
    <MDiv className="absolute inset-0" style={photoStyle(p.section.image?.url)} initial={{ scale: 1.16 }} animate={{ scale: 1 }} transition={{ duration: 14, ease: "easeOut" }} />
    <HeroOverlays />
    <div className="relative mx-auto w-full max-w-6xl px-6 py-24 text-white">
      <div className="max-w-2xl">
        {p.site.tagline && <Eyebrow light>{p.site.tagline}</Eyebrow>}
        <MH1 className="mt-5 text-5xl font-bold leading-[1.04] md:text-7xl" style={heading} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.1, ease: EASE }}>{p.section.headline}</MH1>
        <MP className="mt-6 max-w-xl text-lg leading-relaxed text-white/85" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25, ease: EASE }}>{p.section.subhead}</MP>
        <div className="[&_a]:text-white"><Actions {...p} /></div>
      </div>
    </div>
  </section>
);

function Split({ p, imageLeft }: { p: P; imageLeft: boolean }) {
  const text = (
    <div>
      {p.site.tagline && <Eyebrow>{p.site.tagline}</Eyebrow>}
      <MH1 className="mt-5 text-5xl font-bold leading-[1.02] md:text-7xl" style={heading} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.1, ease: EASE }}>{p.section.headline}</MH1>
      <MP className="mt-6 max-w-lg text-lg leading-relaxed opacity-75" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25, ease: EASE }}>{p.section.subhead}</MP>
      <Actions {...p} />
    </div>
  );
  const img = (
    <MDiv initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: EASE }} className="relative aspect-[4/5] w-full overflow-hidden" style={{ borderRadius: "var(--s50-radius)" }}>
      <MDiv className="absolute inset-0" style={photoStyle(p.section.image?.url)} initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 16, ease: "easeOut" }} />
    </MDiv>
  );
  return (
    <section className="relative overflow-hidden px-6 pb-20 pt-14 md:pt-20">
      <div className="absolute inset-0 opacity-60" style={{ background: "radial-gradient(55% 50% at 80% 0%, color-mix(in srgb, var(--s50-accent) 22%, transparent), transparent 70%)" }} />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
        {imageLeft ? <>{img}{text}</> : <>{text}{img}</>}
      </div>
    </section>
  );
}

const HeroSplitRight: FC<P> = (p) => <Split p={p} imageLeft={false} />;
const HeroSplitLeft: FC<P> = (p) => <Split p={p} imageLeft={true} />;

/** hero-centered — a centered statement, no required photo (great for minimal/luxe). */
const HeroCentered: FC<P> = (p) => (
  <section className="relative overflow-hidden px-6 pb-20 pt-24 text-center md:pt-32">
    <div className="absolute inset-0 opacity-50" style={{ background: "radial-gradient(60% 50% at 50% 0%, color-mix(in srgb, var(--s50-primary) 16%, transparent), transparent 70%)" }} />
    <div className="relative mx-auto max-w-3xl">
      {p.site.tagline && <Eyebrow>{p.site.tagline}</Eyebrow>}
      <MH1 className="mt-5 text-5xl font-bold leading-[1.03] md:text-7xl" style={heading} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, ease: EASE }}>{p.section.headline}</MH1>
      <MP className="mx-auto mt-6 max-w-xl text-lg leading-relaxed opacity-75" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2, ease: EASE }}>{p.section.subhead}</MP>
      <div className="flex justify-center"><Actions {...p} /></div>
      {p.section.image?.url && (
        <MDiv className="mx-auto mt-14 h-[26rem] w-full max-w-5xl overflow-hidden" style={{ borderRadius: "var(--s50-radius)", ...photoStyle(p.section.image.url) }} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3, ease: EASE }} />
      )}
    </div>
  </section>
);

/** hero-card — a rounded gradient card with headline + image (energetic). */
const HeroCard: FC<P> = (p) => (
  <section className="px-5 pt-6 md:pt-8">
    <div className="relative mx-auto grid max-w-6xl items-center gap-8 overflow-hidden px-7 py-14 md:grid-cols-[1.05fr_.95fr] md:px-12 md:py-16" style={{ borderRadius: "28px", background: GRADIENT }}>
      <div className="absolute inset-0 opacity-25" style={{ background: "radial-gradient(50% 60% at 15% 20%, rgba(255,255,255,.5), transparent 60%)" }} />
      <div className="relative text-white">
        {p.site.tagline && <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wide backdrop-blur">{p.site.tagline}</span>}
        <MH1 className="mt-5 text-5xl font-extrabold leading-[1.02] md:text-7xl" style={heading} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.1, ease: EASE }}>{p.section.headline}</MH1>
        <MP className="mt-5 max-w-md text-lg leading-relaxed text-white/90" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25, ease: EASE }}>{p.section.subhead}</MP>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={p.section.ctaHref} onClick={(e) => { if (p.section.ctaHref.startsWith("/")) { e.preventDefault(); p.ctx.onNavigate(p.section.ctaHref); } }} className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 font-bold" style={{ color: "var(--s50-primary)" }}>{p.section.ctaLabel}</a>
          {p.site.nav[1] && <a href={p.site.nav[1].href} onClick={(e) => { e.preventDefault(); p.ctx.onNavigate(p.site.nav[1].href); }} className="inline-flex items-center gap-2 rounded-full border border-white/60 px-8 py-3.5 font-bold text-white">{p.site.nav[1].label}</a>}
        </div>
      </div>
      <MDiv initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: EASE }} className="relative aspect-[4/3] w-full overflow-hidden md:aspect-[5/6]" style={{ borderRadius: "22px" }}>
        <MDiv className="absolute inset-0" style={photoStyle(p.section.image?.url)} initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 14, ease: "easeOut" }} />
      </MDiv>
    </div>
  </section>
);

/** hero-banner — centered headline on a solid/gradient band; no photo needed. */
const HeroBanner: FC<P> = (p) => (
  <section className="px-6 pt-10 md:pt-12">
    <div className="relative mx-auto max-w-6xl overflow-hidden px-6 py-24 text-center text-white md:py-28" style={{ background: GRADIENT, borderRadius: "var(--s50-radius)" }}>
      <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(60% 80% at 20% 15%, rgba(255,255,255,.35), transparent 60%)" }} />
      <div className="relative mx-auto max-w-3xl">
        {p.site.tagline && <span className="text-xs font-semibold uppercase tracking-[0.24em] text-white/80">{p.site.tagline}</span>}
        <MH1 className="mt-4 text-5xl font-bold leading-[1.03] md:text-7xl" style={heading} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, ease: EASE }}>{p.section.headline}</MH1>
        <MP className="mx-auto mt-6 max-w-xl text-lg text-white/90" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2, ease: EASE }}>{p.section.subhead}</MP>
        <div className="mt-9 flex justify-center">
          <a href={p.section.ctaHref} onClick={(e) => { if (p.section.ctaHref.startsWith("/")) { e.preventDefault(); p.ctx.onNavigate(p.section.ctaHref); } }} className="inline-flex items-center gap-2 bg-white px-9 py-4 font-semibold" style={{ color: "var(--s50-primary)", borderRadius: "var(--s50-radius)" }}>{p.section.ctaLabel}</a>
        </div>
      </div>
    </div>
  </section>
);

export const HERO_VARIANTS: Record<string, FC<P>> = {
  "hero-fullbleed": HeroFullbleed,
  "hero-split-right": HeroSplitRight,
  "hero-split-left": HeroSplitLeft,
  "hero-centered": HeroCentered,
  "hero-card": HeroCard,
  "hero-banner": HeroBanner,
};
