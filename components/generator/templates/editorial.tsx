"use client";

import { useState } from "react";
import type { GeneratedSite, GeneratedPage, SiteSection } from "@/lib/generator/site-schema";
import {
  MDiv, MA, MButton, MSpan, MH1, MP, MMain,
  EASE, themeVars, heading, GRADIENT, photoStyle,
  Reveal, Eyebrow, Cta, HeroOverlays, ServiceCards, FeatureGrid, Logo,
  MapPin, Mail, Phone, ArrowRight,
} from "./shared";

/**
 * "Editorial" — light, photographic, serif-display premium look.
 * Big imagery, blended-gradient heroes, generous whitespace.
 */

function Section({ section, site, onNavigate }: { section: SiteSection; site: GeneratedSite; onNavigate: (h: string) => void }) {
  switch (section.kind) {
    case "hero":
      return (
        <section className="relative flex min-h-[90vh] items-center overflow-hidden">
          <MDiv className="absolute inset-0" style={photoStyle(section.image?.url)} initial={{ scale: 1.16 }} animate={{ scale: 1 }} transition={{ duration: 14, ease: "easeOut" }} />
          <HeroOverlays />
          <div className="relative mx-auto w-full max-w-6xl px-6 py-24 text-white">
            <div className="max-w-2xl">
              {site.tagline && <MDiv initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}><Eyebrow light>{site.tagline}</Eyebrow></MDiv>}
              <MH1 className="mt-5 text-5xl font-bold leading-[1.04] md:text-7xl" style={heading} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.1, ease: EASE }}>{section.headline}</MH1>
              <MP className="mt-6 max-w-xl text-lg leading-relaxed text-white/85" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25, ease: EASE }}>{section.subhead}</MP>
              <MDiv className="mt-9 flex flex-wrap gap-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.4, ease: EASE }}>
                <Cta label={section.ctaLabel} href={section.ctaHref} onNavigate={onNavigate} />
                {site.nav[1] && <Cta label={site.nav[1].label} href={site.nav[1].href} onNavigate={onNavigate} variant="ghost" />}
              </MDiv>
            </div>
          </div>
        </section>
      );

    case "pageHeader":
      return (
        <section className="relative flex min-h-[52vh] items-center overflow-hidden">
          <MDiv className="absolute inset-0" style={photoStyle(section.image?.url)} initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 12, ease: "easeOut" }} />
          <HeroOverlays />
          <div className="relative mx-auto w-full max-w-6xl px-6 py-20 text-white">
            <MH1 className="text-4xl font-bold md:text-6xl" style={heading} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>{section.title}</MH1>
            {section.subtitle && <MP className="mt-4 max-w-xl text-lg text-white/85" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15, ease: EASE }}>{section.subtitle}</MP>}
          </div>
        </section>
      );

    case "features":
      return (
        <section className="px-6 py-24">
          <div className="mx-auto max-w-6xl">
            <Reveal><h2 className="max-w-2xl text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
            <div className="mt-14"><FeatureGrid items={section.items} tone="light" /></div>
          </div>
        </section>
      );

    case "services":
      return (
        <section className="px-6 py-24" style={{ background: "linear-gradient(180deg, color-mix(in srgb, var(--s50-primary) 7%, white), white)" }}>
          <div className="mx-auto max-w-6xl">
            <Reveal><h2 className="text-center text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
            {section.intro && <Reveal delay={0.05}><p className="mx-auto mt-4 max-w-2xl text-center text-lg opacity-75">{section.intro}</p></Reveal>}
            <div className="mt-14"><ServiceCards section={section} onNavigate={onNavigate} /></div>
          </div>
        </section>
      );

    case "about":
      return (
        <section className="px-6 py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-14 md:grid-cols-2">
            <Reveal y={40}><div className="h-80 w-full overflow-hidden md:h-[30rem]" style={{ borderRadius: "var(--s50-radius)" }}><div className="h-full w-full" style={photoStyle(section.image?.url)} aria-label={section.image?.alt} /></div></Reveal>
            <Reveal delay={0.1}>
              <Eyebrow>{site.businessName}</Eyebrow>
              <h2 className="mt-4 text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2>
              <p className="mt-5 text-lg leading-relaxed opacity-75">{section.body}</p>
            </Reveal>
          </div>
        </section>
      );

    case "gallery":
      return (
        <section className="px-6 py-24" style={{ background: "linear-gradient(180deg, white, color-mix(in srgb, var(--s50-accent) 6%, white))" }}>
          <div className="mx-auto max-w-6xl">
            <Reveal><h2 className="text-center text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
            <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-3">
              {section.images.map((img, i) => (
                <Reveal key={i} delay={i * 0.06}>
                  <MDiv whileHover={{ scale: 1.03 }} transition={{ duration: 0.3 }} className="h-60 w-full overflow-hidden" style={{ borderRadius: "var(--s50-radius)" }}>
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
        <section className="px-6 py-24">
          <div className="mx-auto max-w-3xl">
            <Reveal><h2 className="text-center text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
            <div className="mt-12 divide-y" style={{ borderColor: "color-mix(in srgb, var(--s50-text) 12%, transparent)" }}>
              {section.items.map((f, i) => (
                <Reveal key={i} delay={i * 0.04}>
                  <details className="group py-5">
                    <summary className="flex cursor-pointer items-center justify-between font-semibold" style={heading}>{f.question}<span className="text-xl opacity-50 transition group-open:rotate-45" style={{ color: "var(--s50-accent)" }}>+</span></summary>
                    <p className="mt-3 leading-relaxed opacity-70">{f.answer}</p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      );

    case "testimonials":
      return (
        <section className="px-6 py-24" style={{ background: "color-mix(in srgb, var(--s50-accent) 8%, white)" }}>
          <div className="mx-auto max-w-5xl">
            <Reveal><h2 className="text-center text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {section.items.map((t, i) => (
                <Reveal key={i} delay={i * 0.08}><figure className="p-8" style={{ borderRadius: "var(--s50-radius)", background: "var(--s50-bg)", boxShadow: "0 12px 40px rgba(0,0,0,.07)" }}><blockquote className="text-lg leading-relaxed" style={heading}>&ldquo;{t.quote}&rdquo;</blockquote><figcaption className="mt-5 text-sm font-semibold">{t.author}{t.role && <span className="font-normal opacity-60"> · {t.role}</span>}</figcaption></figure></Reveal>
              ))}
            </div>
          </div>
        </section>
      );

    case "contact":
      return (
        <section className="px-6 py-24" style={{ background: "linear-gradient(180deg, color-mix(in srgb, var(--s50-primary) 7%, white), white)" }}>
          <div className="mx-auto max-w-5xl">
            <Reveal><h2 className="text-center text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
            {section.blurb && <Reveal delay={0.05}><p className="mx-auto mt-4 max-w-xl text-center text-lg opacity-75">{section.blurb}</p></Reveal>}
            <div className="mt-12 grid gap-10 md:grid-cols-2">
              <Reveal>
                <div className="space-y-4">
                  {section.address && <p className="flex items-center gap-3"><MapPin size={18} style={{ color: "var(--s50-primary)" }} />{section.address}</p>}
                  {section.email && <p className="flex items-center gap-3"><Mail size={18} style={{ color: "var(--s50-primary)" }} />{section.email}</p>}
                  {section.phone && <p className="flex items-center gap-3"><Phone size={18} style={{ color: "var(--s50-primary)" }} />{section.phone}</p>}
                </div>
              </Reveal>
              {section.showForm && (
                <Reveal delay={0.1}>
                  <form className="space-y-3">
                    {["Your name", "Your email"].map((p) => <input key={p} className="w-full border bg-white px-4 py-3 text-sm" style={{ borderRadius: "var(--s50-radius)", borderColor: "color-mix(in srgb, var(--s50-text) 15%, transparent)" }} placeholder={p} />)}
                    <textarea rows={4} className="w-full border bg-white px-4 py-3 text-sm" style={{ borderRadius: "var(--s50-radius)", borderColor: "color-mix(in srgb, var(--s50-text) 15%, transparent)" }} placeholder="Message" />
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
        <section className="relative overflow-hidden px-6 py-28 text-center text-white" style={{ background: GRADIENT }}>
          <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(60% 80% at 20% 20%, rgba(255,255,255,.35), transparent 60%)" }} />
          <div className="relative mx-auto max-w-3xl">
            <Reveal><h2 className="text-4xl font-bold md:text-6xl" style={heading}>{section.headline}</h2></Reveal>
            <Reveal delay={0.1}>
              <div className="mt-9 flex justify-center">
                <MA href={section.ctaHref} onClick={(e: React.MouseEvent) => { if (section.ctaHref.startsWith("/")) { e.preventDefault(); onNavigate(section.ctaHref); } }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} className="inline-flex items-center gap-2 bg-white px-9 py-4 font-semibold" style={{ color: "var(--s50-primary)", borderRadius: "var(--s50-radius)" }}>{section.ctaLabel} <ArrowRight size={18} /></MA>
              </div>
            </Reveal>
          </div>
        </section>
      );
  }
}

function Header({ site, path, onNavigate }: { site: GeneratedSite; path: string; onNavigate: (h: string) => void }) {
  return (
    <header className="sticky top-0 z-30 border-b backdrop-blur-md" style={{ background: "color-mix(in srgb, var(--s50-bg) 82%, transparent)", borderColor: "color-mix(in srgb, var(--s50-text) 8%, transparent)" }}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <button onClick={() => onNavigate("/")} className="flex items-center" aria-label={site.businessName}>
          {site.logo?.url
            ? <Logo logo={site.logo} name={site.businessName} className="h-11 w-auto" />
            : <span className="bg-clip-text text-xl font-bold text-transparent" style={{ ...heading, backgroundImage: GRADIENT }}>{site.businessName}</span>}
        </button>
        <nav className="hidden gap-7 text-sm font-medium md:flex">
          {site.nav.map((n, i) => {
            const active = n.href === path;
            return (
              <button key={i} onClick={() => onNavigate(n.href)} className="relative transition" style={{ color: active ? "var(--s50-primary)" : "color-mix(in srgb, var(--s50-text) 70%, transparent)" }}>
                {n.label}
                {active && <MSpan layoutId="nav-underline" className="absolute -bottom-1.5 left-0 right-0 h-0.5" style={{ background: GRADIENT }} />}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export function EditorialTemplate({ site }: { site: GeneratedSite }) {
  const [path, setPath] = useState(site.pages[0]?.path ?? "/");
  const page: GeneratedPage = site.pages.find((p) => p.path === path) ?? site.pages[0];

  function onNavigate(href: string) {
    if (!href.startsWith("/")) return;
    if (site.pages.some((p) => p.path === href)) setPath(href);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div style={themeVars(site.theme)}>
      <Header site={site} path={path} onNavigate={onNavigate} />
      <MMain key={path} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
        {page.sections.map((s, i) => <Section key={i} section={s} site={site} onNavigate={onNavigate} />)}
      </MMain>

      <footer className="px-6 py-16 text-center" style={{ background: "#0c0c0e", color: "rgba(255,255,255,.65)" }}>
        <p className="bg-clip-text text-2xl font-bold text-transparent" style={{ ...heading, backgroundImage: GRADIENT }}>{site.businessName}</p>
        <nav className="mt-6 flex flex-wrap justify-center gap-6 text-sm">
          {site.nav.map((n, i) => <button key={i} onClick={() => onNavigate(n.href)} className="text-white/60 transition hover:text-white">{n.label}</button>)}
        </nav>
        {site.footer.socials.length > 0 && (
          <div className="mt-5 flex justify-center gap-5 text-sm">
            {site.footer.socials.map((s, i) => <a key={i} href={s.url} className="text-white/50 transition hover:text-white">{s.platform}</a>)}
          </div>
        )}
        {site.footer.text && <p className="mt-6 text-sm text-white/40">{site.footer.text}</p>}
      </footer>
    </div>
  );
}
