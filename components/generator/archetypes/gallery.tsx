"use client";

/**
 * GALLERY-FIRST archetype — a bento mosaic of floating, rounded tiles. The page is
 * built from image tiles and text tiles laid in an asymmetric grid with gaps, so it
 * reads as a wall of floating pictures you move through rather than stacked bands.
 * The hero itself is a bento: a gradient headline tile sitting among photo tiles.
 * Best for vivid / playful / portfolio-style editorial. Same data, ~60–70% different.
 */

import { siteHref, SiteForm } from "@/components/generator/site-runtime";
import { SocialBand } from "@/components/generator/social-band";
import { useState } from "react";
import type { FC, ReactNode } from "react";
import type { GeneratedSite, GeneratedPage, SiteSection } from "@/lib/generator/site-schema";
import {
  MDiv, MH1, EASE, heading, photoStyle, Reveal, Eyebrow,
  ICONS, ServiceDetail, Logo, MapPin, Mail, Phone, ArrowRight, GRADIENT,
} from "@/components/generator/templates/shared";
import { hairline, faintSurface, type VariantCtx } from "@/components/generator/variants/tokens";

type Props = { site: GeneratedSite; page: GeneratedPage; ctx: VariantCtx };
type Section = SiteSection;

const WRAP = "mx-auto w-full max-w-6xl px-5 md:px-8";
const TILE = "overflow-hidden";
const tileStyle: React.CSSProperties = { borderRadius: "calc(var(--s50-radius) + 6px)" };

// ── floating pill nav ─────────────────────────────────────────────────────────

function PillNav({ site, path, onNavigate }: { site: GeneratedSite; path: string; onNavigate: (h: string) => void }) {
  return (
    <header className={`${WRAP} pt-6`}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3" style={{ ...tileStyle, background: faintSurface, border: `1px solid ${hairline}` }}>
        <a href={siteHref(onNavigate, "/")} onClick={(e) => { e.preventDefault(); onNavigate("/"); }} className="flex items-center gap-2">
          <Logo logo={site.logo} name={site.businessName} className="h-7 w-auto" />
          {!site.logo?.url && <span className="text-lg font-semibold" style={heading}>{site.businessName}</span>}
        </a>
        <nav className="flex flex-wrap items-center gap-x-5 gap-y-1">
          {site.nav.map((item) => {
            const active = item.href === path;
            return (
              <a key={item.href} href={siteHref(onNavigate, item.href)} onClick={(e) => { if (item.href.startsWith("/")) { e.preventDefault(); onNavigate(item.href); } }} className="text-sm font-medium transition-opacity hover:opacity-100" style={{ opacity: active ? 1 : 0.65, color: active ? "var(--s50-accent)" : "var(--s50-text)" }}>{item.label}</a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

// ── hero bento ─────────────────────────────────────────────────────────────────

const Hero: FC<{ s: Extract<Section, { kind: "hero" }>; site: GeneratedSite; onNavigate: (h: string) => void; extras: string[] }> = ({ s, site, onNavigate, extras }) => (
  <section className={`${WRAP} pt-5`}>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:grid-rows-2" style={{ gridAutoRows: "minmax(150px, auto)" }}>
      <Reveal className="col-span-2 row-span-2 md:col-span-2">
        <div className="flex h-full flex-col justify-between p-8 text-white md:p-10" style={{ ...tileStyle, background: GRADIENT }}>
          <Eyebrow light>{site.tagline ?? site.businessName}</Eyebrow>
          <MH1 className="mt-4 text-4xl font-bold leading-[1.02] md:text-6xl" style={heading} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.85, ease: EASE }}>{s.headline}</MH1>
          <div>
            <p className="mb-6 mt-5 max-w-sm text-white/85">{s.subhead}</p>
            <a href={siteHref(onNavigate, s.ctaHref)} onClick={(e) => { if (s.ctaHref.startsWith("/")) { e.preventDefault(); onNavigate(s.ctaHref); } }} className="inline-flex items-center gap-2 bg-white px-7 py-3 font-semibold" style={{ color: "var(--s50-primary)", borderRadius: "var(--s50-radius)" }}>{s.ctaLabel} <ArrowRight size={17} /></a>
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.08} className="col-span-2 row-span-2 md:col-span-2">
        <div className={`h-full min-h-[18rem] w-full ${TILE}`} style={{ ...tileStyle, ...photoStyle(s.image?.url) }} aria-label={s.image?.alt} />
      </Reveal>
      {extras.slice(0, 2).map((url, i) => (
        <Reveal key={i} delay={0.12 + i * 0.05} className="col-span-1 md:col-span-1">
          <MDiv whileHover={{ scale: 1.02 }} transition={{ duration: 0.35 }} className={`h-40 w-full md:h-full ${TILE}`} style={{ ...tileStyle, ...photoStyle(url) }} />
        </Reveal>
      ))}
    </div>
  </section>
);

const PageHeader: FC<{ s: Extract<Section, { kind: "pageHeader" }> }> = ({ s }) => (
  <section className={`${WRAP} pt-5`}>
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3" style={{ gridAutoRows: "minmax(140px, auto)" }}>
      <Reveal className="md:col-span-2">
        <div className="flex h-full flex-col justify-center p-8 md:p-10" style={{ ...tileStyle, background: faintSurface, border: `1px solid ${hairline}` }}>
          <Eyebrow>{s.subtitle ? "Overview" : "Page"}</Eyebrow>
          <h1 className="mt-3 text-4xl font-bold md:text-6xl" style={heading}>{s.title}</h1>
          {s.subtitle && <p className="mt-4 max-w-md text-lg opacity-75">{s.subtitle}</p>}
        </div>
      </Reveal>
      {s.image?.url && <Reveal delay={0.08}><div className={`h-full min-h-[14rem] w-full ${TILE}`} style={{ ...tileStyle, ...photoStyle(s.image.url) }} aria-label={s.image.alt} /></Reveal>}
    </div>
  </section>
);

const About: FC<{ s: Extract<Section, { kind: "about" }>; businessName: string }> = ({ s, businessName }) => (
  <section className={`${WRAP} pt-3`}>
    <div className="grid grid-cols-1 gap-3 md:grid-cols-5" style={{ gridAutoRows: "minmax(140px, auto)" }}>
      <Reveal className="md:col-span-3">
        <div className="flex h-full flex-col justify-center p-8 md:p-10" style={{ ...tileStyle, background: faintSurface, border: `1px solid ${hairline}` }}>
          <Eyebrow>{businessName}</Eyebrow>
          <h2 className="mt-3 text-3xl font-bold md:text-4xl" style={heading}>{s.title}</h2>
          <p className="mt-4 leading-relaxed opacity-80">{s.body}</p>
        </div>
      </Reveal>
      {s.image?.url && <Reveal delay={0.08} className="md:col-span-2"><div className={`h-full min-h-[14rem] w-full ${TILE}`} style={{ ...tileStyle, ...photoStyle(s.image.url) }} aria-label={s.image.alt} /></Reveal>}
    </div>
  </section>
);

const Features: FC<{ s: Extract<Section, { kind: "features" }> }> = ({ s }) => (
  <section className={`${WRAP} pt-3`}>
    <Reveal><h2 className="px-1 pb-4 text-3xl font-bold md:text-4xl" style={heading}>{s.title}</h2></Reveal>
    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
      {s.items.map((it, i) => {
        const I = (it.icon && ICONS[it.icon]) || null;
        return (
          <Reveal key={i} delay={i * 0.06}>
            <MDiv whileHover={{ y: -6 }} transition={{ duration: 0.3, ease: EASE }} className="h-full p-7" style={{ ...tileStyle, background: faintSurface, border: `1px solid ${hairline}` }}>
              {I && <span className="inline-flex h-11 w-11 items-center justify-center text-white" style={{ background: GRADIENT, borderRadius: "var(--s50-radius)" }}><I size={20} /></span>}
              <h3 className="mt-4 text-lg font-semibold" style={heading}>{it.title}</h3>
              <p className="mt-2 leading-relaxed opacity-70">{it.description}</p>
            </MDiv>
          </Reveal>
        );
      })}
    </div>
  </section>
);

const Services: FC<{ s: Extract<Section, { kind: "services" }>; onNavigate: (h: string) => void }> = ({ s, onNavigate }) => {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className={`${WRAP} pt-3`}>
      <Reveal>
        <div className="px-1 pb-4">
          <h2 className="text-3xl font-bold md:text-5xl" style={heading}>{s.title}</h2>
          {s.intro && <p className="mt-3 max-w-xl text-lg opacity-75">{s.intro}</p>}
        </div>
      </Reveal>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {s.items.map((it, i) => {
          const big = i % 5 === 0;
          return (
            <Reveal key={i} delay={i * 0.05} className={big ? "col-span-2 md:col-span-1" : ""}>
              <button type="button" onClick={() => setOpen(i)} className={`group relative block h-56 w-full text-left md:h-64 ${TILE}`} style={tileStyle}>
                <div className="absolute inset-0 transition duration-700 group-hover:scale-105" style={photoStyle(it.image?.url)} aria-label={it.image?.alt} />
                <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 42%, rgba(0,0,0,.76))" }} />
                {it.price && <span className="absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold text-white backdrop-blur-sm" style={{ background: "color-mix(in srgb, var(--s50-primary) 85%, transparent)" }}>{it.price}</span>}
                <div className="absolute inset-x-4 bottom-4 text-white">
                  <h3 className="text-lg font-semibold" style={heading}>{it.name}</h3>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold" style={{ color: "var(--s50-accent)" }}>View <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" /></span>
                </div>
              </button>
            </Reveal>
          );
        })}
      </div>
      <ServiceDetail item={open !== null ? s.items[open] : null} onClose={() => setOpen(null)} onNavigate={onNavigate} />
    </section>
  );
};

const Gallery: FC<{ s: Extract<Section, { kind: "gallery" }> }> = ({ s }) => (
  <section className={`${WRAP} pt-3`}>
    <Reveal><h2 className="px-1 pb-4 text-3xl font-bold md:text-5xl" style={heading}>{s.title}</h2></Reveal>
    <div className="grid auto-rows-[130px] grid-cols-2 gap-3 md:auto-rows-[170px] md:grid-cols-4">
      {s.images.map((img, i) => {
        const span = i % 6 === 0 ? "col-span-2 row-span-2" : i % 4 === 0 ? "row-span-2" : "";
        return (
          <Reveal key={i} delay={i * 0.04} className={span}>
            <MDiv whileHover={{ scale: 1.02 }} transition={{ duration: 0.35 }} className={`h-full w-full ${TILE}`} style={{ ...tileStyle, ...photoStyle(img.url) }} aria-label={img.alt} />
          </Reveal>
        );
      })}
    </div>
  </section>
);

const Faq: FC<{ s: Extract<Section, { kind: "faq" }> }> = ({ s }) => (
  <section className={`${WRAP} pt-3`}>
    <Reveal><h2 className="px-1 pb-4 text-3xl font-bold md:text-4xl" style={heading}>{s.title}</h2></Reveal>
    <div className="grid gap-3 md:grid-cols-2">
      {s.items.map((f, i) => (
        <Reveal key={i} delay={i * 0.04}>
          <div className="h-full p-6" style={{ ...tileStyle, background: faintSurface, border: `1px solid ${hairline}` }}>
            <h3 className="text-lg font-semibold" style={heading}>{f.question}</h3>
            <p className="mt-2 leading-relaxed opacity-70">{f.answer}</p>
          </div>
        </Reveal>
      ))}
    </div>
  </section>
);

const Cta: FC<{ s: Extract<Section, { kind: "cta" }>; onNavigate: (h: string) => void }> = ({ s, onNavigate }) => (
  <section className={`${WRAP} pt-3`}>
    <Reveal>
      <div className="p-10 text-center text-white md:p-16" style={{ ...tileStyle, background: GRADIENT }}>
        <h2 className="mx-auto max-w-2xl text-3xl font-bold md:text-5xl" style={heading}>{s.headline}</h2>
        <div className="mt-8 flex justify-center">
          <a href={siteHref(onNavigate, s.ctaHref)} onClick={(e) => { if (s.ctaHref.startsWith("/")) { e.preventDefault(); onNavigate(s.ctaHref); } }} className="inline-flex items-center gap-2 bg-white px-8 py-3.5 font-semibold" style={{ color: "var(--s50-primary)", borderRadius: "var(--s50-radius)" }}>{s.ctaLabel} <ArrowRight size={18} /></a>
        </div>
      </div>
    </Reveal>
  </section>
);

const Contact: FC<{ s: Extract<Section, { kind: "contact" }> }> = ({ s }) => (
  <section className={`${WRAP} pt-3`}>
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <Reveal>
        <div className="h-full p-8 md:p-10" style={{ ...tileStyle, background: faintSurface, border: `1px solid ${hairline}` }}>
          <h2 className="text-3xl font-bold md:text-4xl" style={heading}>{s.title}</h2>
          {s.blurb && <p className="mt-4 max-w-sm text-lg opacity-75">{s.blurb}</p>}
          <div className="mt-6 space-y-3">
            {s.address && <p className="flex items-center gap-3"><MapPin size={18} style={{ color: "var(--s50-accent)" }} />{s.address}</p>}
            {s.email && <p className="flex items-center gap-3"><Mail size={18} style={{ color: "var(--s50-accent)" }} />{s.email}</p>}
            {s.phone && <p className="flex items-center gap-3"><Phone size={18} style={{ color: "var(--s50-accent)" }} />{s.phone}</p>}
          </div>
        </div>
      </Reveal>
      {s.showForm && (
        <Reveal delay={0.08}>
          <SiteForm className="h-full space-y-3 p-8 md:p-10" style={{ ...tileStyle, background: faintSurface, border: `1px solid ${hairline}` }}>
            {["Your name", "Your email"].map((p) => (
              <input key={p} placeholder={p} className="w-full px-4 py-3 text-sm outline-none" style={{ borderRadius: "var(--s50-radius)", background: "color-mix(in srgb, var(--s50-text) 6%, transparent)", border: `1px solid ${hairline}`, color: "var(--s50-text)" }} />
            ))}
            <textarea rows={4} placeholder="Message" className="w-full px-4 py-3 text-sm outline-none" style={{ borderRadius: "var(--s50-radius)", background: "color-mix(in srgb, var(--s50-text) 6%, transparent)", border: `1px solid ${hairline}`, color: "var(--s50-text)" }} />
            <button type="button" className="w-full py-3 font-semibold text-white" style={{ background: GRADIENT, borderRadius: "var(--s50-radius)" }}>Send message</button>
          </SiteForm>
        </Reveal>
      )}
    </div>
  </section>
);

function MiniFooter({ site, onNavigate }: { site: GeneratedSite; onNavigate: (h: string) => void }) {
  return (
    <footer className={`${WRAP} py-12`}>
      <div className="flex flex-col items-center gap-4 p-8 text-center md:flex-row md:justify-between md:text-left" style={{ ...tileStyle, background: faintSurface, border: `1px solid ${hairline}` }}>
        <span className="text-xl font-semibold" style={heading}>{site.businessName}</span>
        <nav className="flex flex-wrap justify-center gap-x-5 gap-y-1">
          {site.nav.map((item) => (
            <a key={item.href} href={siteHref(onNavigate, item.href)} onClick={(e) => { if (item.href.startsWith("/")) { e.preventDefault(); onNavigate(item.href); } }} className="text-sm opacity-70 hover:opacity-100" style={{ color: "var(--s50-text)" }}>{item.label}</a>
          ))}
        </nav>
        <p className="text-xs opacity-55">&copy; {new Date().getFullYear()} {site.businessName}</p>
      </div>
    </footer>
  );
}

function renderBlock(section: Section, site: GeneratedSite, onNavigate: (h: string) => void, extras: string[]): ReactNode {
  switch (section.kind) {
    case "hero": return <Hero s={section} site={site} onNavigate={onNavigate} extras={extras} />;
    case "pageHeader": return <PageHeader s={section} />;
    case "about": return <About s={section} businessName={site.businessName} />;
    case "features": return <Features s={section} />;
    case "services": return <Services s={section} onNavigate={onNavigate} />;
    case "gallery": return <Gallery s={section} />;
    case "faq": return <Faq s={section} />;
    case "cta": return <Cta s={section} onNavigate={onNavigate} />;
    case "contact": return <Contact s={section} />;
    default: return null;
  }
}

/** Collect image URLs from across the site to fill the hero bento's small tiles. */
function collectImages(site: GeneratedSite): string[] {
  const urls: string[] = [];
  for (const p of site.pages) {
    for (const s of p.sections) {
      if (s.kind === "gallery") {
        for (const img of s.images) if (img.url) urls.push(img.url);
      } else if (s.kind === "services") {
        for (const it of s.items) if (it.image?.url) urls.push(it.image.url);
      } else if ("image" in s && (s as { image?: { url?: string } }).image?.url) {
        urls.push((s as { image: { url: string } }).image.url);
      }
    }
  }
  return [...new Set(urls)];
}

// ── the archetype ─────────────────────────────────────────────────────────────

export function GalleryFirst({ site, page, ctx }: Props) {
  const onNavigate = ctx.onNavigate;
  const heroUrl = page.sections.find((s) => s.kind === "hero")?.image?.url;
  const extras = collectImages(site).filter((u) => u !== heroUrl);
  return (
    <div className="pb-6">
      <PillNav site={site} path={page.path} onNavigate={onNavigate} />
      <MDiv key={page.path} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="space-y-3 pt-3">
        {page.sections.map((section, i) => <div key={i}>{renderBlock(section, site, onNavigate, extras)}</div>)}
      </MDiv>
      <SocialBand site={site} />
      <MiniFooter site={site} onNavigate={onNavigate} />
    </div>
  );
}
