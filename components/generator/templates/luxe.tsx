"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import type { GeneratedSite, GeneratedPage, SiteSection } from "@/lib/generator/site-schema";
import {
  MDiv, MH1, MP, MMain, MSpan,
  EASE, themeVars, heading, photoStyle,
  Reveal, Eyebrow, ServiceDetail, ArrowRight, Logo,
  GalleryGrid, FaqList, ContactBlock,
} from "./shared";

/**
 * "Luxe" — a restrained, high-end editorial look. NO big gradients, NO photo
 * cards: a muted ivory/espresso canvas, thin hairline rules, serif numerals,
 * and large alternating image/text service rows. Deliberately unlike Editorial.
 */

const INK = "#1b1712";
const IVORY = "#f3efe8";
const num = (i: number) => String(i + 1).padStart(2, "0");

function LuxeHero({ site, section, onNavigate }: { site: GeneratedSite; section: Extract<SiteSection, { kind: "hero" }>; onNavigate: (h: string) => void }) {
  return (
    <section className="relative flex min-h-[94vh] items-center justify-center overflow-hidden text-center">
      <MDiv className="absolute inset-0" style={photoStyle(section.image?.url)} initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 18, ease: "easeOut" }} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(0deg, rgba(18,13,9,.74), rgba(18,13,9,.3))" }} />
      <div className="pointer-events-none absolute inset-4 border md:inset-6" style={{ borderColor: "rgba(255,255,255,.28)" }} />
      <div className="relative mx-auto max-w-3xl px-6 text-white">
        {site.tagline && <MSpan className="text-[11px] uppercase tracking-[0.38em] text-white/80" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>{site.tagline}</MSpan>}
        <MH1 className="mt-6 text-5xl font-normal leading-[1.06] md:text-7xl" style={heading} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.1, ease: EASE }}>{section.headline}</MH1>
        <div className="mx-auto mt-7 h-px w-20" style={{ background: "rgba(255,255,255,.5)" }} />
        <MP className="mx-auto mt-7 max-w-xl text-lg font-light leading-relaxed text-white/85" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.25, ease: EASE }}>{section.subhead}</MP>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <LuxeButton label={section.ctaLabel} href={section.ctaHref} onNavigate={onNavigate} solid />
          {site.nav[1] && <LuxeButton label={site.nav[1].label} href={site.nav[1].href} onNavigate={onNavigate} />}
        </div>
      </div>
    </section>
  );
}

function LuxeButton({ label, href, onNavigate, solid }: { label: string; href: string; onNavigate: (h: string) => void; solid?: boolean }) {
  const base = "inline-flex items-center gap-2 px-9 py-3.5 text-xs font-medium uppercase tracking-[0.2em] transition";
  const style: CSSProperties = solid
    ? { background: IVORY, color: INK }
    : { border: "1px solid rgba(255,255,255,.55)", color: "#fff" };
  return (
    <button onClick={() => (href.startsWith("/") ? onNavigate(href) : undefined)} className={base} style={style}>{label}</button>
  );
}

function LuxeServices({ site, section, onNavigate }: { site: GeneratedSite; section: Extract<SiteSection, { kind: "services" }>; onNavigate: (h: string) => void }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="px-6 py-28" style={{ background: IVORY }}>
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <Eyebrow>{site.businessName}</Eyebrow>
          <h2 className="mt-4 text-4xl font-normal md:text-6xl" style={heading}>{section.title}</h2>
          {section.intro && <p className="mx-auto mt-5 max-w-2xl text-lg font-light opacity-70">{section.intro}</p>}
        </div>
        <div className="mt-20 space-y-24">
          {section.items.map((it, i) => {
            const left = i % 2 === 0;
            const img = (
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                <div className="h-full w-full" style={photoStyle(it.image?.url)} aria-label={it.image?.alt} />
                <div className="pointer-events-none absolute inset-3 border" style={{ borderColor: "rgba(255,255,255,.4)" }} />
              </div>
            );
            const txt = (
              <div>
                <span className="text-[11px] uppercase tracking-[0.3em]" style={{ color: "var(--s50-primary)" }}>Service — {num(i)}</span>
                <h3 className="mt-4 text-3xl font-normal md:text-4xl" style={heading}>{it.name}</h3>
                <div className="mt-5 h-px w-14" style={{ background: "var(--s50-primary)" }} />
                <p className="mt-6 font-light leading-relaxed opacity-75">{it.description}</p>
                {it.price && <p className="mt-5 text-sm uppercase tracking-[0.2em] opacity-60">{it.price}</p>}
                <button onClick={() => setOpen(i)} className="mt-7 inline-flex items-center gap-2 border-b pb-1 text-xs font-medium uppercase tracking-[0.2em]" style={{ borderColor: "var(--s50-primary)", color: INK }}>
                  Discover <ArrowRight size={14} />
                </button>
              </div>
            );
            return (
              <Reveal key={i} y={40}>
                <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
                  {left ? <>{img}{txt}</> : <><div className="md:order-2">{img}</div><div className="md:order-1">{txt}</div></>}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
      <ServiceDetail item={open !== null ? section.items[open] : null} onClose={() => setOpen(null)} onNavigate={onNavigate} />
    </section>
  );
}

function LuxeFeatures({ section }: { section: Extract<SiteSection, { kind: "features" }> }) {
  return (
    <section className="px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal><h2 className="text-center text-3xl font-normal md:text-5xl" style={heading}>{section.title}</h2></Reveal>
        <div className="mt-16 grid gap-12 md:grid-cols-3 md:gap-16">
          {section.items.map((it, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <div className="border-t pt-7" style={{ borderColor: "var(--s50-primary)" }}>
                <span className="text-3xl font-normal" style={{ ...heading, color: "var(--s50-primary)" }}>{num(i)}</span>
                <h3 className="mt-5 text-xl font-normal" style={heading}>{it.title}</h3>
                <p className="mt-3 font-light leading-relaxed opacity-70">{it.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function LuxeAbout({ site, section }: { site: GeneratedSite; section: Extract<SiteSection, { kind: "about" }> }) {
  return (
    <section className="px-6 py-28" style={{ background: IVORY }}>
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1fr_1.1fr] md:gap-20">
        <Reveal y={40}>
          <div className="relative aspect-[4/5] w-full overflow-hidden">
            <div className="h-full w-full" style={photoStyle(section.image?.url)} aria-label={section.image?.alt} />
            <div className="pointer-events-none absolute inset-3 border" style={{ borderColor: "rgba(255,255,255,.4)" }} />
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <span className="text-[11px] uppercase tracking-[0.3em]" style={{ color: "var(--s50-primary)" }}>{site.businessName}</span>
          <h2 className="mt-4 text-3xl font-normal md:text-5xl" style={heading}>{section.title}</h2>
          <div className="mt-6 h-px w-14" style={{ background: "var(--s50-primary)" }} />
          <p className="mt-7 text-lg font-light leading-relaxed opacity-75">{section.body}</p>
        </Reveal>
      </div>
    </section>
  );
}

function LuxePageHeader({ section }: { section: Extract<SiteSection, { kind: "pageHeader" }> }) {
  return (
    <section className="relative flex min-h-[52vh] items-center justify-center overflow-hidden text-center">
      <MDiv className="absolute inset-0" style={photoStyle(section.image?.url)} initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ duration: 14, ease: "easeOut" }} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(0deg, rgba(18,13,9,.7), rgba(18,13,9,.35))" }} />
      <div className="pointer-events-none absolute inset-4 border md:inset-6" style={{ borderColor: "rgba(255,255,255,.28)" }} />
      <div className="relative mx-auto max-w-2xl px-6 text-white">
        <MH1 className="text-4xl font-normal md:text-6xl" style={heading} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}>{section.title}</MH1>
        {section.subtitle && <><div className="mx-auto mt-6 h-px w-16" style={{ background: "rgba(255,255,255,.5)" }} /><p className="mx-auto mt-6 max-w-xl text-lg font-light text-white/85">{section.subtitle}</p></>}
      </div>
    </section>
  );
}

function LuxeCta({ section, onNavigate }: { section: Extract<SiteSection, { kind: "cta" }>; onNavigate: (h: string) => void }) {
  return (
    <section className="px-6 py-28 text-center" style={{ background: INK, color: IVORY }}>
      <div className="mx-auto max-w-2xl">
        <Reveal><h2 className="text-4xl font-normal md:text-6xl" style={heading}>{section.headline}</h2></Reveal>
        <Reveal delay={0.1}>
          <div className="mt-9 flex justify-center">
            <button onClick={() => (section.ctaHref.startsWith("/") ? onNavigate(section.ctaHref) : undefined)} className="inline-flex items-center gap-2 px-10 py-4 text-xs font-medium uppercase tracking-[0.22em]" style={{ background: IVORY, color: INK }}>{section.ctaLabel}</button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function LuxeTestimonials({ section }: { section: Extract<SiteSection, { kind: "testimonials" }> }) {
  return (
    <section className="px-6 py-28">
      <div className="mx-auto max-w-3xl text-center">
        <Reveal><h2 className="text-3xl font-normal md:text-5xl" style={heading}>{section.title}</h2></Reveal>
        <div className="mt-12 space-y-10">
          {section.items.map((t, i) => (
            <Reveal key={i} delay={i * 0.06}><blockquote className="text-2xl font-light italic leading-relaxed" style={heading}>&ldquo;{t.quote}&rdquo;<footer className="mt-5 text-xs uppercase not-italic tracking-[0.25em] opacity-55">{t.author}{t.role && ` · ${t.role}`}</footer></blockquote></Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Section({ section, site, onNavigate }: { section: SiteSection; site: GeneratedSite; onNavigate: (h: string) => void }) {
  switch (section.kind) {
    case "hero": return <LuxeHero site={site} section={section} onNavigate={onNavigate} />;
    case "pageHeader": return <LuxePageHeader section={section} />;
    case "features": return <LuxeFeatures section={section} />;
    case "services": return <LuxeServices site={site} section={section} onNavigate={onNavigate} />;
    case "about": return <LuxeAbout site={site} section={section} />;
    case "gallery": return <GalleryGrid section={section} />;
    case "faq": return <FaqList section={section} />;
    case "contact": return <ContactBlock section={section} onNavigate={onNavigate} />;
    case "cta": return <LuxeCta section={section} onNavigate={onNavigate} />;
    case "testimonials": return <LuxeTestimonials section={section} />;
  }
}

function Header({ site, path, onNavigate }: { site: GeneratedSite; path: string; onNavigate: (h: string) => void }) {
  return (
    <header className="sticky top-0 z-30 border-b backdrop-blur-md" style={{ background: "color-mix(in srgb, var(--s50-bg) 86%, transparent)", borderColor: "color-mix(in srgb, var(--s50-text) 12%, transparent)" }}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <button onClick={() => onNavigate("/")} className="flex items-center" aria-label={site.businessName}>
          {site.logo?.url
            ? <Logo logo={site.logo} name={site.businessName} className="h-12 w-auto" />
            : <span className="text-xl font-normal uppercase tracking-[0.18em]" style={heading}>{site.businessName}</span>}
        </button>
        <nav className="hidden gap-9 text-[11px] font-medium uppercase tracking-[0.2em] md:flex">
          {site.nav.map((n, i) => {
            const active = n.href === path;
            return (
              <button key={i} onClick={() => onNavigate(n.href)} className="relative transition" style={{ color: active ? "var(--s50-primary)" : "color-mix(in srgb, var(--s50-text) 60%, transparent)" }}>
                {n.label}
                {active && <MSpan layoutId="nav-underline-luxe" className="absolute -bottom-1.5 left-0 right-0 h-px" style={{ background: "var(--s50-primary)" }} />}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export function LuxeTemplate({ site }: { site: GeneratedSite }) {
  const [path, setPath] = useState(site.pages[0]?.path ?? "/");
  const page: GeneratedPage = site.pages.find((p) => p.path === path) ?? site.pages[0];

  function onNavigate(href: string) {
    if (!href.startsWith("/")) return;
    if (site.pages.some((p) => p.path === href)) setPath(href);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const vars: CSSProperties = {
    ...themeVars(site.theme, { bg: IVORY, text: INK }),
    ["--s50-heading" as string]: "'Fraunces', 'Playfair Display', Georgia, serif",
    ["--s50-radius" as string]: "0px",
  };

  return (
    <div style={vars}>
      <Header site={site} path={path} onNavigate={onNavigate} />
      <MMain key={path} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
        {page.sections.map((s, i) => <Section key={i} section={s} site={site} onNavigate={onNavigate} />)}
      </MMain>

      <footer className="border-t px-6 py-16 text-center" style={{ borderColor: "color-mix(in srgb, var(--s50-text) 14%, transparent)" }}>
        <p className="text-2xl font-normal uppercase tracking-[0.18em]" style={heading}>{site.businessName}</p>
        <nav className="mt-6 flex flex-wrap justify-center gap-8 text-[11px] font-medium uppercase tracking-[0.2em]">
          {site.nav.map((n, i) => <button key={i} onClick={() => onNavigate(n.href)} className="opacity-55 transition hover:opacity-100">{n.label}</button>)}
        </nav>
        {site.footer.text && <p className="mt-7 text-sm font-light opacity-45">{site.footer.text}</p>}
      </footer>
    </div>
  );
}
