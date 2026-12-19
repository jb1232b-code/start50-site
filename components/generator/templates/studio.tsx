"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import type { GeneratedSite, GeneratedPage, SiteSection } from "@/lib/generator/site-schema";
import {
  MDiv, MA, MButton, MSpan, MH1, MP, MMain,
  EASE, themeVars, heading, GRADIENT, photoStyle,
  Reveal, Eyebrow, Cta, ServiceCards, FeatureGrid, Logo,
  MapPin, Mail, Phone, ArrowRight,
} from "./shared";

/**
 * "Studio" — dark, high-contrast, modern. Oversized geometric type, split
 * hero, numbered sections. Same GeneratedSite data, a completely different look —
 * the proof that new skins are cheap once the engine is fixed.
 */

const SURFACE = "color-mix(in srgb, var(--s50-primary) 9%, #14141c)";
const BORDER = "1px solid color-mix(in srgb, #ffffff 12%, transparent)";

function Section({ section, site, onNavigate }: { section: SiteSection; site: GeneratedSite; onNavigate: (h: string) => void }) {
  switch (section.kind) {
    case "hero":
      return (
        <section className="relative overflow-hidden px-6 pb-20 pt-16 md:pt-24">
          <div className="absolute inset-0 opacity-70" style={{ background: "radial-gradient(60% 50% at 80% 0%, color-mix(in srgb, var(--s50-accent) 26%, transparent), transparent 70%)" }} />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1.1fr_.9fr]">
            <div>
              {site.tagline && <MDiv initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}><Eyebrow>{site.tagline}</Eyebrow></MDiv>}
              <MH1 className="mt-5 text-5xl font-bold leading-[1.02] md:text-7xl" style={heading} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.1, ease: EASE }}>{section.headline}</MH1>
              <MP className="mt-6 max-w-lg text-lg leading-relaxed opacity-70" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25, ease: EASE }}>{section.subhead}</MP>
              <MDiv className="mt-9 flex flex-wrap gap-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.4, ease: EASE }}>
                <Cta label={section.ctaLabel} href={section.ctaHref} onNavigate={onNavigate} />
                {site.nav[1] && <Cta label={site.nav[1].label} href={site.nav[1].href} onNavigate={onNavigate} variant="ghost" />}
              </MDiv>
            </div>
            <MDiv initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }} className="relative aspect-[4/5] w-full overflow-hidden" style={{ borderRadius: "var(--s50-radius)", border: BORDER }}>
              <MDiv className="absolute inset-0" style={photoStyle(section.image?.url)} initial={{ scale: 1.14 }} animate={{ scale: 1 }} transition={{ duration: 16, ease: "easeOut" }} />
              <div className="absolute inset-0" style={{ background: "linear-gradient(130deg, color-mix(in srgb, var(--s50-primary) 40%, transparent), transparent 60%)", mixBlendMode: "multiply" }} />
            </MDiv>
          </div>
        </section>
      );

    case "pageHeader":
      return (
        <section className="relative overflow-hidden px-6 pb-14 pt-20">
          <div className="absolute inset-0 opacity-70" style={{ background: "radial-gradient(50% 60% at 15% 0%, color-mix(in srgb, var(--s50-primary) 28%, transparent), transparent 70%)" }} />
          <div className="relative mx-auto max-w-6xl">
            <MH1 className="text-4xl font-bold md:text-6xl" style={heading} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>{section.title}</MH1>
            {section.subtitle && <MP className="mt-4 max-w-xl text-lg opacity-70" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15, ease: EASE }}>{section.subtitle}</MP>}
          </div>
          {section.image?.url && (
            <Reveal className="relative mx-auto mt-10 max-w-6xl">
              <div className="h-56 w-full overflow-hidden md:h-72" style={{ borderRadius: "var(--s50-radius)", border: BORDER, ...photoStyle(section.image.url) }} aria-label={section.image.alt} />
            </Reveal>
          )}
        </section>
      );

    case "features":
      return (
        <section className="px-6 py-20">
          <div className="mx-auto max-w-6xl">
            <Reveal><h2 className="max-w-2xl text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
            <div className="mt-12"><FeatureGrid items={section.items} tone="dark" /></div>
          </div>
        </section>
      );

    case "services":
      return (
        <section className="px-6 py-20">
          <div className="mx-auto max-w-6xl">
            <Reveal><h2 className="text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
            {section.intro && <Reveal delay={0.05}><p className="mt-4 max-w-2xl text-lg opacity-70">{section.intro}</p></Reveal>}
            <div className="mt-12"><ServiceCards section={section} onNavigate={onNavigate} /></div>
          </div>
        </section>
      );

    case "about":
      return (
        <section className="px-6 py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-14 md:grid-cols-2">
            <Reveal delay={0.1}>
              <Eyebrow>{site.businessName}</Eyebrow>
              <h2 className="mt-4 text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2>
              <p className="mt-5 text-lg leading-relaxed opacity-70">{section.body}</p>
            </Reveal>
            <Reveal y={40}><div className="aspect-square w-full overflow-hidden" style={{ borderRadius: "var(--s50-radius)", border: BORDER, ...photoStyle(section.image?.url) }} aria-label={section.image?.alt} /></Reveal>
          </div>
        </section>
      );

    case "gallery":
      return (
        <section className="px-6 py-20">
          <div className="mx-auto max-w-6xl">
            <Reveal><h2 className="text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
            <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4">
              {section.images.map((img, i) => (
                <Reveal key={i} delay={i * 0.05}>
                  <MDiv whileHover={{ scale: 1.04 }} transition={{ duration: 0.3 }} className={`w-full overflow-hidden ${i % 3 === 0 ? "aspect-[3/4]" : "aspect-square"}`} style={{ borderRadius: "var(--s50-radius)", border: BORDER }}>
                    <div className="h-full w-full" style={photoStyle(img.url)} aria-label={img.alt} />
                  </MDiv>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      );

    case "faq":
      return (
        <section className="px-6 py-20">
          <div className="mx-auto max-w-3xl">
            <Reveal><h2 className="text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
            <div className="mt-10 space-y-3">
              {section.items.map((f, i) => (
                <Reveal key={i} delay={i * 0.04}>
                  <details className="group p-5" style={{ borderRadius: "var(--s50-radius)", background: SURFACE, border: BORDER }}>
                    <summary className="flex cursor-pointer items-center justify-between font-semibold" style={heading}>{f.question}<span className="text-xl opacity-60 transition group-open:rotate-45" style={{ color: "var(--s50-accent)" }}>+</span></summary>
                    <p className="mt-3 leading-relaxed opacity-65">{f.answer}</p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      );

    case "testimonials":
      return (
        <section className="px-6 py-20">
          <div className="mx-auto max-w-5xl">
            <Reveal><h2 className="text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {section.items.map((t, i) => (
                <Reveal key={i} delay={i * 0.08}><figure className="p-8" style={{ borderRadius: "var(--s50-radius)", background: SURFACE, border: BORDER }}><blockquote className="text-lg leading-relaxed" style={heading}>&ldquo;{t.quote}&rdquo;</blockquote><figcaption className="mt-5 text-sm font-semibold opacity-80">{t.author}{t.role && <span className="font-normal opacity-50"> · {t.role}</span>}</figcaption></figure></Reveal>
              ))}
            </div>
          </div>
        </section>
      );

    case "contact":
      return (
        <section className="px-6 py-20">
          <div className="mx-auto max-w-5xl rounded-[inherit] p-8 md:p-12" style={{ borderRadius: "var(--s50-radius)", background: SURFACE, border: BORDER }}>
            <Reveal><h2 className="text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
            {section.blurb && <Reveal delay={0.05}><p className="mt-4 max-w-xl text-lg opacity-70">{section.blurb}</p></Reveal>}
            <div className="mt-10 grid gap-10 md:grid-cols-2">
              <Reveal>
                <div className="space-y-4">
                  {section.address && <p className="flex items-center gap-3"><MapPin size={18} style={{ color: "var(--s50-accent)" }} />{section.address}</p>}
                  {section.email && <p className="flex items-center gap-3"><Mail size={18} style={{ color: "var(--s50-accent)" }} />{section.email}</p>}
                  {section.phone && <p className="flex items-center gap-3"><Phone size={18} style={{ color: "var(--s50-accent)" }} />{section.phone}</p>}
                </div>
              </Reveal>
              {section.showForm && (
                <Reveal delay={0.1}>
                  <form className="space-y-3">
                    {["Your name", "Your email"].map((p) => <input key={p} className="w-full px-4 py-3 text-sm text-white placeholder-white/40" style={{ borderRadius: "var(--s50-radius)", background: "rgba(255,255,255,.05)", border: BORDER }} placeholder={p} />)}
                    <textarea rows={4} className="w-full px-4 py-3 text-sm text-white placeholder-white/40" style={{ borderRadius: "var(--s50-radius)", background: "rgba(255,255,255,.05)", border: BORDER }} placeholder="Message" />
                    <MButton type="button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="w-full py-3 font-semibold text-white" style={{ background: GRADIENT, borderRadius: "var(--s50-radius)" }}>Send message</MButton>
                  </form>
                </Reveal>
              )}
            </div>
          </div>
        </section>
      );

    case "cta":
      return (
        <section className="px-6 py-20">
          <div className="relative mx-auto max-w-6xl overflow-hidden px-8 py-20 text-center text-white md:py-24" style={{ background: GRADIENT, borderRadius: "var(--s50-radius)" }}>
            <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(60% 80% at 20% 20%, rgba(255,255,255,.35), transparent 60%)" }} />
            <div className="relative mx-auto max-w-3xl">
              <Reveal><h2 className="text-4xl font-bold md:text-6xl" style={heading}>{section.headline}</h2></Reveal>
              <Reveal delay={0.1}>
                <div className="mt-9 flex justify-center">
                  <MA href={section.ctaHref} onClick={(e: React.MouseEvent) => { if (section.ctaHref.startsWith("/")) { e.preventDefault(); onNavigate(section.ctaHref); } }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} className="inline-flex items-center gap-2 bg-white px-9 py-4 font-semibold" style={{ color: "var(--s50-primary)", borderRadius: "var(--s50-radius)" }}>{section.ctaLabel} <ArrowRight size={18} /></MA>
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      );
  }
}

function Header({ site, path, onNavigate }: { site: GeneratedSite; path: string; onNavigate: (h: string) => void }) {
  return (
    <header className="sticky top-0 z-30 border-b backdrop-blur-md" style={{ background: "color-mix(in srgb, var(--s50-bg) 78%, transparent)", borderColor: "color-mix(in srgb, #ffffff 10%, transparent)" }}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <button onClick={() => onNavigate("/")} className="flex items-center gap-2 text-lg font-bold" style={heading} aria-label={site.businessName}>
          {site.logo?.url ? (
            <Logo logo={site.logo} name={site.businessName} className="h-11 w-auto" />
          ) : (
            <>
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: GRADIENT }} />
              {site.businessName}
            </>
          )}
        </button>
        <nav className="hidden gap-7 text-xs font-semibold uppercase tracking-widest md:flex">
          {site.nav.map((n, i) => {
            const active = n.href === path;
            return (
              <button key={i} onClick={() => onNavigate(n.href)} className="relative transition" style={{ color: active ? "var(--s50-text)" : "color-mix(in srgb, var(--s50-text) 55%, transparent)" }}>
                {n.label}
                {active && <MSpan layoutId="nav-underline-studio" className="absolute -bottom-1.5 left-0 right-0 h-0.5" style={{ background: GRADIENT }} />}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export function StudioTemplate({ site }: { site: GeneratedSite }) {
  const [path, setPath] = useState(site.pages[0]?.path ?? "/");
  const page: GeneratedPage = site.pages.find((p) => p.path === path) ?? site.pages[0];

  function onNavigate(href: string) {
    if (!href.startsWith("/")) return;
    if (site.pages.some((p) => p.path === href)) setPath(href);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Studio forces a dark surface and a geometric heading face, whatever the content theme.
  const vars: CSSProperties = { ...themeVars(site.theme, { bg: "#0b0b12", text: "#f4f4f7" }), ["--s50-heading" as string]: "'Space Grotesk', 'Plus Jakarta Sans', ui-sans-serif, sans-serif" };

  return (
    <div style={vars}>
      <Header site={site} path={path} onNavigate={onNavigate} />
      <MMain key={path} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
        {page.sections.map((s, i) => <Section key={i} section={s} site={site} onNavigate={onNavigate} />)}
      </MMain>

      <footer className="border-t px-6 py-16 text-center" style={{ borderColor: "color-mix(in srgb, #ffffff 10%, transparent)" }}>
        <p className="flex items-center justify-center gap-2 text-2xl font-bold" style={heading}>
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: GRADIENT }} />
          {site.businessName}
        </p>
        <nav className="mt-6 flex flex-wrap justify-center gap-6 text-xs font-semibold uppercase tracking-widest">
          {site.nav.map((n, i) => <button key={i} onClick={() => onNavigate(n.href)} className="opacity-55 transition hover:opacity-100">{n.label}</button>)}
        </nav>
        {site.footer.socials.length > 0 && (
          <div className="mt-5 flex justify-center gap-5 text-sm">
            {site.footer.socials.map((s, i) => <a key={i} href={s.url} className="opacity-50 transition hover:opacity-100">{s.platform}</a>)}
          </div>
        )}
        {site.footer.text && <p className="mt-6 text-sm opacity-40">{site.footer.text}</p>}
      </footer>
    </div>
  );
}
