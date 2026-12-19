"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import type { GeneratedSite, GeneratedPage, SiteSection } from "@/lib/generator/site-schema";
import {
  MDiv, MH1, MP, MMain, MSpan,
  EASE, themeVars, heading, GRADIENT, photoStyle,
  Reveal, Eyebrow, ServiceCards, FeatureGrid, Logo,
  PageHeaderImage, AboutSplit, GalleryGrid, FaqList, ContactBlock, CtaBand,
} from "./shared";

/**
 * "Vivid" — bright, energetic, rounded, colour-blocked. Big friendly type,
 * a gradient hero card, playful tints (cafés, fitness, kids, startups).
 */

function Section({ section, site, onNavigate }: { section: SiteSection; site: GeneratedSite; onNavigate: (h: string) => void }) {
  switch (section.kind) {
    case "hero":
      return (
        <section className="px-5 pt-6 md:pt-8">
          <div className="relative mx-auto grid max-w-6xl items-center gap-8 overflow-hidden px-7 py-14 md:grid-cols-[1.05fr_.95fr] md:px-12 md:py-16" style={{ borderRadius: "28px", background: GRADIENT }}>
            <div className="absolute inset-0 opacity-25" style={{ background: "radial-gradient(50% 60% at 15% 20%, rgba(255,255,255,.5), transparent 60%)" }} />
            <div className="relative text-white">
              {site.tagline && <MDiv initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}><span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wide backdrop-blur">{site.tagline}</span></MDiv>}
              <MH1 className="mt-5 text-5xl font-extrabold leading-[1.02] md:text-7xl" style={heading} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.1, ease: EASE }}>{section.headline}</MH1>
              <MP className="mt-5 max-w-md text-lg leading-relaxed text-white/90" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25, ease: EASE }}>{section.subhead}</MP>
              <MDiv className="mt-8 flex flex-wrap gap-3" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.4, ease: EASE }}>
                <MSpan className="inline-flex" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                  <a href={section.ctaHref} onClick={(e) => { if (section.ctaHref.startsWith("/")) { e.preventDefault(); onNavigate(section.ctaHref); } }} className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 font-bold" style={{ color: "var(--s50-primary)" }}>{section.ctaLabel}</a>
                </MSpan>
                {site.nav[1] && <a href={site.nav[1].href} onClick={(e) => { e.preventDefault(); onNavigate(site.nav[1].href); }} className="inline-flex items-center gap-2 rounded-full border border-white/60 px-8 py-3.5 font-bold text-white">{site.nav[1].label}</a>}
              </MDiv>
            </div>
            <MDiv initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: EASE }} className="relative aspect-[4/3] w-full overflow-hidden md:aspect-[5/6]" style={{ borderRadius: "22px" }}>
              <MDiv className="absolute inset-0" style={photoStyle(section.image?.url)} initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 14, ease: "easeOut" }} />
            </MDiv>
          </div>
        </section>
      );

    case "pageHeader":
      return <PageHeaderImage section={section} />;

    case "features":
      return (
        <section className="px-6 py-20">
          <div className="mx-auto max-w-6xl">
            <Reveal><Eyebrow>{site.businessName}</Eyebrow></Reveal>
            <Reveal><h2 className="mt-3 max-w-2xl text-3xl font-extrabold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
            <div className="mt-12"><FeatureGrid items={section.items} tone="light" /></div>
          </div>
        </section>
      );

    case "services":
      return (
        <section className="px-6 py-20" style={{ background: "color-mix(in srgb, var(--s50-accent) 8%, var(--s50-bg))" }}>
          <div className="mx-auto max-w-6xl">
            <Reveal><h2 className="text-3xl font-extrabold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
            {section.intro && <Reveal delay={0.05}><p className="mt-4 max-w-2xl text-lg opacity-75">{section.intro}</p></Reveal>}
            <div className="mt-12"><ServiceCards section={section} onNavigate={onNavigate} /></div>
          </div>
        </section>
      );

    case "about":
      return <AboutSplit section={section} businessName={site.businessName} imageRight={false} />;
    case "gallery":
      return <GalleryGrid section={section} />;
    case "faq":
      return <FaqList section={section} />;
    case "contact":
      return <ContactBlock section={section} onNavigate={onNavigate} />;
    case "cta":
      return <CtaBand section={section} onNavigate={onNavigate} />;

    case "testimonials":
      return (
        <section className="px-6 py-20">
          <div className="mx-auto max-w-5xl">
            <Reveal><h2 className="text-3xl font-extrabold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {section.items.map((t, i) => (
                <Reveal key={i} delay={i * 0.08}><figure className="p-7" style={{ borderRadius: "22px", background: "color-mix(in srgb, var(--s50-primary) 7%, var(--s50-bg))" }}><blockquote className="text-lg leading-relaxed" style={heading}>&ldquo;{t.quote}&rdquo;</blockquote><figcaption className="mt-4 text-sm font-semibold opacity-70">{t.author}{t.role && <span className="font-normal opacity-60"> · {t.role}</span>}</figcaption></figure></Reveal>
              ))}
            </div>
          </div>
        </section>
      );
  }
}

function Header({ site, path, onNavigate }: { site: GeneratedSite; path: string; onNavigate: (h: string) => void }) {
  return (
    <header className="sticky top-0 z-30 backdrop-blur-md" style={{ background: "color-mix(in srgb, var(--s50-bg) 80%, transparent)" }}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <button onClick={() => onNavigate("/")} className="flex items-center" aria-label={site.businessName}>
          {site.logo?.url
            ? <Logo logo={site.logo} name={site.businessName} className="h-11 w-auto" />
            : <span className="bg-clip-text text-xl font-extrabold text-transparent" style={{ ...heading, backgroundImage: GRADIENT }}>{site.businessName}</span>}
        </button>
        <nav className="hidden items-center gap-1 rounded-full p-1 text-sm font-semibold md:flex" style={{ background: "color-mix(in srgb, var(--s50-text) 6%, transparent)" }}>
          {site.nav.map((n, i) => {
            const active = n.href === path;
            return (
              <button key={i} onClick={() => onNavigate(n.href)} className="rounded-full px-4 py-1.5 transition" style={active ? { background: GRADIENT, color: "#fff" } : { color: "color-mix(in srgb, var(--s50-text) 70%, transparent)" }}>
                {n.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export function VividTemplate({ site }: { site: GeneratedSite }) {
  const [path, setPath] = useState(site.pages[0]?.path ?? "/");
  const page: GeneratedPage = site.pages.find((p) => p.path === path) ?? site.pages[0];

  function onNavigate(href: string) {
    if (!href.startsWith("/")) return;
    if (site.pages.some((p) => p.path === href)) setPath(href);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const vars: CSSProperties = {
    ...themeVars(site.theme),
    ["--s50-heading" as string]: "'Poppins', 'Plus Jakarta Sans', ui-sans-serif, sans-serif",
    ["--s50-radius" as string]: "22px",
  };

  return (
    <div style={vars}>
      <Header site={site} path={path} onNavigate={onNavigate} />
      <MMain key={path} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
        {page.sections.map((s, i) => <Section key={i} section={s} site={site} onNavigate={onNavigate} />)}
      </MMain>

      <footer className="px-6 py-16 text-center" style={{ background: "color-mix(in srgb, var(--s50-primary) 6%, var(--s50-bg))" }}>
        <p className="bg-clip-text text-2xl font-extrabold text-transparent" style={{ ...heading, backgroundImage: GRADIENT }}>{site.businessName}</p>
        <nav className="mt-6 flex flex-wrap justify-center gap-5 text-sm font-semibold">
          {site.nav.map((n, i) => <button key={i} onClick={() => onNavigate(n.href)} className="opacity-65 transition hover:opacity-100">{n.label}</button>)}
        </nav>
        {site.footer.text && <p className="mt-6 text-sm opacity-50">{site.footer.text}</p>}
      </footer>
    </div>
  );
}
