"use client";

import { siteHref } from "@/components/generator/site-runtime";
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
          <a href={siteHref(p.ctx.onNavigate, p.section.ctaHref)} onClick={(e) => { if (p.section.ctaHref.startsWith("/")) { e.preventDefault(); p.ctx.onNavigate(p.section.ctaHref); } }} className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 font-bold" style={{ color: "var(--s50-primary)" }}>{p.section.ctaLabel}</a>
          {p.site.nav[1] && <a href={siteHref(p.ctx.onNavigate, p.site.nav[1].href)} onClick={(e) => { e.preventDefault(); p.ctx.onNavigate(p.site.nav[1].href); }} className="inline-flex items-center gap-2 rounded-full border border-white/60 px-8 py-3.5 font-bold text-white">{p.site.nav[1].label}</a>}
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
          <a href={siteHref(p.ctx.onNavigate, p.section.ctaHref)} onClick={(e) => { if (p.section.ctaHref.startsWith("/")) { e.preventDefault(); p.ctx.onNavigate(p.section.ctaHref); } }} className="inline-flex items-center gap-2 bg-white px-9 py-4 font-semibold" style={{ color: "var(--s50-primary)", borderRadius: "var(--s50-radius)" }}>{p.section.ctaLabel}</a>
        </div>
      </div>
    </div>
  </section>
);

/* ── Six further compositions. Each uses ONLY the hero's own photo, so no picture on the
      site is ever shown twice. ───────────────────────────────────────────────────── */

const onDark = "[&_a]:text-white";
const WhiteCta: FC<P> = (p) => (
  <a
    href={siteHref(p.ctx.onNavigate, p.section.ctaHref)}
    onClick={(e) => { if (p.section.ctaHref.startsWith("/")) { e.preventDefault(); p.ctx.onNavigate(p.section.ctaHref); } }}
    className="inline-flex items-center gap-2 bg-white px-8 py-3.5 font-bold"
    style={{ color: "var(--s50-primary)", borderRadius: "var(--s50-radius)" }}
  >
    {p.section.ctaLabel}
  </a>
);

/** hero-wordmark — full-bleed photo carrying the business name as a giant wordmark. */
const HeroWordmark: FC<P> = (p) => {
  const n = p.site.businessName.length;
  const size = n > 22 ? "text-[9vw] md:text-[6.4vw]" : n > 13 ? "text-[12vw] md:text-[8.6vw]" : "text-[17vw] md:text-[12.5vw]";
  return (
    <section className="relative flex min-h-[90vh] items-end overflow-hidden">
      <MDiv className="absolute inset-0" style={photoStyle(p.section.image?.url)} initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 14, ease: "easeOut" }} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,.78) 0%, rgba(0,0,0,.25) 45%, rgba(0,0,0,.05) 100%)" }} />
      <div className="relative w-full px-6 pb-10 text-white md:px-10">
        <MDiv className={`${size} font-bold leading-[0.86]`} style={{ ...heading, letterSpacing: "-0.045em" }} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE }}>
          {p.site.businessName}
        </MDiv>
        <div className="mt-6 grid gap-6 border-t border-white/30 pt-6 md:grid-cols-[1.2fr_1fr] md:items-end">
          <MH1 className="max-w-2xl text-2xl leading-snug md:text-4xl" style={heading} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2, ease: EASE }}>{p.section.headline}</MH1>
          <div className="md:justify-self-end">
            <p className="max-w-sm text-white/80">{p.section.subhead}</p>
            <div className={onDark}><Actions {...p} /></div>
          </div>
        </div>
      </div>
    </section>
  );
};

/** hero-colorblock — a solid brand-colour stage with bold type and a photo rising from the base. */
const HeroColorblock: FC<P> = (p) => (
  <section className="relative overflow-hidden text-white" style={{ background: "var(--s50-primary)" }}>
    <div className="absolute -right-24 -top-24 size-[30rem] rounded-full opacity-25" style={{ background: "var(--s50-accent)" }} />
    <div className="relative mx-auto grid max-w-6xl items-end gap-10 px-6 pt-16 md:grid-cols-[1.1fr_.9fr] md:pt-24">
      <div className="pb-14 md:pb-24">
        {p.site.tagline && <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em]">{p.site.tagline}</span>}
        <MH1 className="mt-6 text-6xl font-extrabold leading-[0.95] md:text-8xl" style={heading} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, ease: EASE }}>{p.section.headline}</MH1>
        <MP className="mt-6 max-w-md text-lg text-white/85" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2, ease: EASE }}>{p.section.subhead}</MP>
        <div className="mt-8"><WhiteCta {...p} /></div>
      </div>
      <MDiv className="relative" initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.15, ease: EASE }}>
        <div className="aspect-[4/5] w-full overflow-hidden rounded-t-[2.5rem] shadow-2xl" style={photoStyle(p.section.image?.url)} />
        <div className="absolute -left-5 top-10 flex size-24 -rotate-12 items-center justify-center rounded-full text-center text-[11px] font-extrabold uppercase leading-tight shadow-lg md:size-28" style={{ background: "var(--s50-accent)" }}>
          {p.section.ctaLabel}
        </div>
      </MDiv>
    </div>
  </section>
);

/** hero-halves — a true 50/50 split screen: edge-to-edge photo beside a tinted text panel. */
const HeroHalves: FC<P> = (p) => (
  <section className="grid min-h-[86vh] md:grid-cols-2">
    <div className="relative min-h-[46vh] overflow-hidden">
      <MDiv className="absolute inset-0" style={photoStyle(p.section.image?.url)} initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ duration: 14, ease: "easeOut" }} />
    </div>
    <div className="flex items-center px-8 py-16 md:px-14" style={{ background: "color-mix(in srgb, var(--s50-primary) 11%, var(--s50-bg))" }}>
      <div className="max-w-lg">
        {p.site.tagline && <Eyebrow>{p.site.tagline}</Eyebrow>}
        <MH1 className="mt-5 text-5xl font-bold leading-[1.02] md:text-7xl" style={heading} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.75, ease: EASE }}>{p.section.headline}</MH1>
        <div className="mt-6 h-1 w-16" style={{ background: "var(--s50-accent)" }} />
        <MP className="mt-6 text-lg leading-relaxed opacity-80" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2, ease: EASE }}>{p.section.subhead}</MP>
        <Actions {...p} />
      </div>
    </div>
  </section>
);

/** hero-triptych — centered statement over three staggered panels cut from the one photo. */
const HeroTriptych: FC<P> = (p) => (
  <section className="relative overflow-hidden px-6 pb-16 pt-16 md:pt-24">
    <div className="mx-auto max-w-4xl text-center">
      {p.site.tagline && <Eyebrow>{p.site.tagline}</Eyebrow>}
      <MH1 className="mt-5 text-5xl font-bold leading-[1.03] md:text-7xl" style={heading} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, ease: EASE }}>{p.section.headline}</MH1>
      <MP className="mx-auto mt-6 max-w-xl text-lg opacity-75" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2, ease: EASE }}>{p.section.subhead}</MP>
      <div className="flex justify-center"><Actions {...p} /></div>
    </div>
    <div className="mx-auto mt-14 grid max-w-6xl grid-cols-3 gap-3 md:gap-5">
      {(["0% 50%", "50% 50%", "100% 50%"] as const).map((pos, i) => (
        <MDiv
          key={pos}
          className={`h-64 overflow-hidden md:h-[26rem] ${i === 1 ? "" : i === 0 ? "mt-8 md:mt-14" : "mt-4 md:mt-24"}`}
          style={{ ...photoStyle(p.section.image?.url), backgroundSize: "320% auto", backgroundPosition: pos, borderRadius: "var(--s50-radius)" }}
          initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.25 + i * 0.12, ease: EASE }}
        />
      ))}
    </div>
  </section>
);

/** hero-arch — the photo in a tall arched window, text flanking it on either side. */
const HeroArch: FC<P> = (p) => (
  <section className="relative overflow-hidden px-6 pb-16 pt-14 md:pt-20">
    <div className="absolute inset-x-0 top-0 h-2/3 opacity-70" style={{ background: "linear-gradient(to bottom, color-mix(in srgb, var(--s50-accent) 14%, transparent), transparent)" }} />
    <div className="relative mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[1fr_minmax(0,22rem)_1fr]">
      <div>
        {p.site.tagline && <Eyebrow>{p.site.tagline}</Eyebrow>}
        <MH1 className="mt-5 text-5xl font-bold leading-[1.04] md:text-6xl" style={heading} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.75, ease: EASE }}>{p.section.headline}</MH1>
      </div>
      <MDiv className="relative mx-auto w-full max-w-[22rem]" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE }}>
        <div className="absolute -inset-3 rounded-t-full" style={{ border: "1px solid color-mix(in srgb, var(--s50-text) 25%, transparent)" }} />
        <div className="aspect-[3/4.4] w-full overflow-hidden rounded-t-full" style={photoStyle(p.section.image?.url)} />
      </MDiv>
      <div>
        <MP className="text-lg leading-relaxed opacity-80" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.75, delay: 0.15, ease: EASE }}>{p.section.subhead}</MP>
        <Actions {...p} />
      </div>
    </div>
  </section>
);

/** hero-poster — full-bleed photo with the message on a solid card, like a gallery label. */
const HeroPoster: FC<P> = (p) => (
  <section className="relative flex min-h-[88vh] items-end overflow-hidden p-5 md:p-10">
    <MDiv className="absolute inset-0" style={photoStyle(p.section.image?.url)} initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ duration: 14, ease: "easeOut" }} />
    <MDiv
      className="relative w-full max-w-xl p-8 shadow-2xl md:p-11"
      style={{ background: "var(--s50-bg)", color: "var(--s50-text)", borderRadius: "var(--s50-radius)" }}
      initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}
    >
      {p.site.tagline && <Eyebrow>{p.site.tagline}</Eyebrow>}
      <MH1 className="mt-4 text-4xl font-bold leading-[1.05] md:text-5xl" style={heading}>{p.section.headline}</MH1>
      <p className="mt-4 leading-relaxed opacity-75">{p.section.subhead}</p>
      <Actions {...p} />
    </MDiv>
  </section>
);

export const HERO_VARIANTS: Record<string, FC<P>> = {
  "hero-fullbleed": HeroFullbleed,
  "hero-split-right": HeroSplitRight,
  "hero-split-left": HeroSplitLeft,
  "hero-centered": HeroCentered,
  "hero-card": HeroCard,
  "hero-banner": HeroBanner,
  "hero-wordmark": HeroWordmark,
  "hero-colorblock": HeroColorblock,
  "hero-halves": HeroHalves,
  "hero-triptych": HeroTriptych,
  "hero-arch": HeroArch,
  "hero-poster": HeroPoster,
};
