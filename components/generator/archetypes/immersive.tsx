"use client";

/**
 * IMMERSIVE archetype — full-bleed, photography-led, with a floating overlay menu.
 *
 * The opposite of the classic stacked page: the hero fills the whole viewport with
 * imagery and the nav floats on top as a translucent pill. Content sits in frosted-
 * glass cards layered over full-bleed photo panels, and services become a horizontal
 * rail of floating image cards you scroll through ("navigating inside the pictures").
 * Best for cinematic / vivid / studio looks. Same GeneratedSite data, ~60–70%
 * different architecture.
 */

import { siteHref, SiteForm } from "@/components/generator/site-runtime";
import { SocialBand } from "@/components/generator/social-band";
import { useState } from "react";
import type { FC, ReactNode } from "react";
import type { GeneratedSite, GeneratedPage, SiteSection } from "@/lib/generator/site-schema";
import {
  MDiv, MH1, MP, EASE, heading, photoStyle, Reveal, HeroOverlays, Eyebrow,
  Cta, ICONS, ServiceDetail, Logo, MapPin, Mail, Phone, ArrowRight, GRADIENT,
} from "@/components/generator/templates/shared";
import { hairline, type VariantCtx } from "@/components/generator/variants/tokens";

type Props = { site: GeneratedSite; page: GeneratedPage; ctx: VariantCtx };
type Section = SiteSection;

const GLASS: React.CSSProperties = {
  background: "color-mix(in srgb, var(--s50-bg) 62%, transparent)",
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
  border: `1px solid ${hairline}`,
  borderRadius: "var(--s50-radius)",
};

// ── floating overlay nav ─────────────────────────────────────────────────────

function FloatingNav({ site, path, onNavigate }: { site: GeneratedSite; path: string; onNavigate: (h: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 px-4 pt-4 md:px-8 md:pt-6">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 md:px-6" style={GLASS}>
        <a href={siteHref(onNavigate, "/")} onClick={(e) => { e.preventDefault(); onNavigate("/"); }} className="flex items-center gap-2">
          <Logo logo={site.logo} name={site.businessName} className="h-7 w-auto" />
          {!site.logo?.url && <span className="text-lg font-semibold" style={heading}>{site.businessName}</span>}
        </a>
        <nav className="hidden items-center gap-7 md:flex">
          {site.nav.map((item) => {
            const active = item.href === path;
            return (
              <a
                key={item.href}
                href={siteHref(onNavigate, item.href)}
                onClick={(e) => { if (item.href.startsWith("/")) { e.preventDefault(); onNavigate(item.href); } }}
                className="text-sm font-medium transition-opacity hover:opacity-100"
                style={{ opacity: active ? 1 : 0.7, color: active ? "var(--s50-accent)" : "var(--s50-text)" }}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
        <button type="button" className="md:hidden" aria-label="Menu" onClick={() => setOpen((v) => !v)} style={{ color: "var(--s50-text)" }}>
          <span className="block text-xl leading-none">☰</span>
        </button>
      </div>
      {open && (
        <div className="mx-auto mt-2 max-w-6xl p-3 md:hidden" style={GLASS}>
          {site.nav.map((item) => (
            <a key={item.href} href={siteHref(onNavigate, item.href)} onClick={(e) => { if (item.href.startsWith("/")) { e.preventDefault(); onNavigate(item.href); setOpen(false); } }} className="block px-3 py-2 text-sm font-medium" style={{ color: "var(--s50-text)" }}>
              {item.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}

// ── full-bleed hero ──────────────────────────────────────────────────────────

const Hero: FC<{ s: Extract<Section, { kind: "hero" }>; site: GeneratedSite; onNavigate: (h: string) => void }> = ({ s, site, onNavigate }) => (
  <section className="relative flex min-h-[100svh] items-end overflow-hidden">
    <MDiv className="absolute inset-0" style={photoStyle(s.image?.url)} initial={{ scale: 1.14 }} animate={{ scale: 1 }} transition={{ duration: 16, ease: "easeOut" }} aria-label={s.image?.alt} />
    <HeroOverlays />
    <div className="relative mx-auto w-full max-w-6xl px-6 pb-24 pt-32 text-white md:pb-32">
      <Reveal>
        <Eyebrow light>{site.tagline ?? site.businessName}</Eyebrow>
      </Reveal>
      <MH1
        className="mt-4 max-w-4xl text-[12vw] font-bold leading-[0.95] md:text-[6rem]"
        style={heading}
        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE }}
      >
        {s.headline}
      </MH1>
      <MP className="mt-6 max-w-xl text-lg text-white/85 md:text-xl" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: EASE }}>
        {s.subhead}
      </MP>
      <div className="mt-9 flex flex-wrap gap-4">
        <Cta label={s.ctaLabel} href={s.ctaHref} onNavigate={onNavigate} />
        {site.nav[1] && <Cta label={site.nav[1].label} href={site.nav[1].href} onNavigate={onNavigate} variant="ghost" />}
      </div>
    </div>
    <div className="absolute inset-x-0 bottom-6 flex justify-center">
      <MDiv className="text-white/70" animate={{ y: [0, 8, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}>↓</MDiv>
    </div>
  </section>
);

const PageHeader: FC<{ s: Extract<Section, { kind: "pageHeader" }> }> = ({ s }) => (
  <section className="relative flex min-h-[70svh] items-end overflow-hidden">
    <MDiv className="absolute inset-0" style={photoStyle(s.image?.url)} initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 14, ease: "easeOut" }} aria-label={s.image?.alt} />
    <HeroOverlays />
    <div className="relative mx-auto w-full max-w-6xl px-6 pb-16 pt-32 text-white">
      <MH1 className="text-4xl font-bold md:text-7xl" style={heading} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}>{s.title}</MH1>
      {s.subtitle && <p className="mt-4 max-w-xl text-lg text-white/85">{s.subtitle}</p>}
    </div>
  </section>
);

// ── full-bleed photo panel with a floating glass card ────────────────────────

const About: FC<{ s: Extract<Section, { kind: "about" }>; businessName: string }> = ({ s, businessName }) => (
  <section className="relative flex min-h-[88svh] items-center overflow-hidden">
    <div className="absolute inset-0" style={photoStyle(s.image?.url)} aria-label={s.image?.alt} />
    <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(0,0,0,.5), transparent 70%)" }} />
    <div className="relative mx-auto w-full max-w-6xl px-6">
      <Reveal>
        <div className="max-w-xl p-8 text-[var(--s50-text)] md:p-12" style={GLASS}>
          <Eyebrow>{businessName}</Eyebrow>
          <h2 className="mt-4 text-3xl font-bold md:text-5xl" style={heading}>{s.title}</h2>
          <p className="mt-5 text-lg leading-relaxed opacity-80">{s.body}</p>
        </div>
      </Reveal>
    </div>
  </section>
);

// ── features as floating glass cards over a dark immersive band ───────────────

const Features: FC<{ s: Extract<Section, { kind: "features" }> }> = ({ s }) => (
  <section className="px-6 py-24 md:py-32">
    <div className="mx-auto max-w-6xl">
      <Reveal><h2 className="max-w-2xl text-3xl font-bold md:text-5xl" style={heading}>{s.title}</h2></Reveal>
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {s.items.map((it, i) => {
          const I = (it.icon && ICONS[it.icon]) || null;
          return (
            <Reveal key={i} delay={i * 0.08}>
              <MDiv whileHover={{ y: -8 }} transition={{ duration: 0.3, ease: EASE }} className="h-full p-8" style={GLASS}>
                {I && <span className="inline-flex h-12 w-12 items-center justify-center text-white" style={{ background: GRADIENT, borderRadius: "var(--s50-radius)" }}><I size={22} /></span>}
                <h3 className="mt-5 text-xl font-semibold" style={heading}>{it.title}</h3>
                <p className="mt-2 leading-relaxed opacity-75">{it.description}</p>
              </MDiv>
            </Reveal>
          );
        })}
      </div>
    </div>
  </section>
);

// ── services as a horizontal rail of floating image cards ─────────────────────

const Services: FC<{ s: Extract<Section, { kind: "services" }>; onNavigate: (h: string) => void }> = ({ s, onNavigate }) => {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <h2 className="text-3xl font-bold md:text-5xl" style={heading}>{s.title}</h2>
          {s.intro && <p className="mt-4 max-w-xl text-lg opacity-75">{s.intro}</p>}
        </Reveal>
      </div>
      <div className="mt-12 flex snap-x gap-5 overflow-x-auto px-6 pb-6 [scrollbar-width:none] md:gap-6" style={{ scrollPaddingLeft: 24 }}>
        {s.items.map((it, i) => (
          <Reveal key={i} delay={i * 0.05} className="shrink-0 snap-start">
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="group relative block h-[26rem] w-[20rem] overflow-hidden text-left md:h-[30rem] md:w-[23rem]"
              style={{ borderRadius: "var(--s50-radius)" }}
            >
              <div className="absolute inset-0 transition duration-700 group-hover:scale-105" style={photoStyle(it.image?.url)} aria-label={it.image?.alt} />
              <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 40%, rgba(0,0,0,.78))" }} />
              {it.price && <span className="absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-bold text-white backdrop-blur-sm" style={{ background: "color-mix(in srgb, var(--s50-primary) 85%, transparent)" }}>{it.price}</span>}
              <div className="absolute inset-x-5 bottom-5 text-white">
                <h3 className="text-2xl font-semibold" style={heading}>{it.name}</h3>
                <p className="mt-1.5 line-clamp-2 text-sm text-white/80">{it.description}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: "var(--s50-accent)" }}>View <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" /></span>
              </div>
            </button>
          </Reveal>
        ))}
      </div>
      <ServiceDetail item={open !== null ? s.items[open] : null} onClose={() => setOpen(null)} onNavigate={onNavigate} />
    </section>
  );
};

// ── edge-to-edge immersive gallery ────────────────────────────────────────────

const Gallery: FC<{ s: Extract<Section, { kind: "gallery" }> }> = ({ s }) => (
  <section className="py-24 md:py-32">
    <div className="mx-auto mb-10 max-w-6xl px-6">
      <Reveal><h2 className="text-3xl font-bold md:text-5xl" style={heading}>{s.title}</h2></Reveal>
    </div>
    <div className="grid grid-cols-2 gap-1.5 md:grid-cols-3">
      {s.images.map((img, i) => (
        <Reveal key={i} delay={i * 0.04} className={i % 7 === 0 ? "col-span-2 md:col-span-2" : ""}>
          <MDiv whileHover={{ scale: 1.02 }} transition={{ duration: 0.4 }} className="h-[40vw] w-full overflow-hidden md:h-[26vw]">
            <div className="h-full w-full" style={photoStyle(img.url)} aria-label={img.alt} />
          </MDiv>
        </Reveal>
      ))}
    </div>
  </section>
);

const Faq: FC<{ s: Extract<Section, { kind: "faq" }> }> = ({ s }) => (
  <section className="px-6 py-24 md:py-28">
    <div className="mx-auto max-w-3xl">
      <Reveal><h2 className="text-3xl font-bold md:text-5xl" style={heading}>{s.title}</h2></Reveal>
      <div className="mt-10 space-y-3">
        {s.items.map((f, i) => (
          <Reveal key={i} delay={i * 0.04}>
            <details className="group p-5" style={GLASS}>
              <summary className="flex cursor-pointer items-center justify-between font-semibold" style={heading}>{f.question}<span className="text-xl opacity-60 transition group-open:rotate-45" style={{ color: "var(--s50-accent)" }}>+</span></summary>
              <p className="mt-3 leading-relaxed opacity-75">{f.answer}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const CtaPanel: FC<{ s: Extract<Section, { kind: "cta" }>; onNavigate: (h: string) => void; image?: string }> = ({ s, onNavigate, image }) => (
  <section className="relative flex min-h-[60svh] items-center justify-center overflow-hidden text-center">
    <div className="absolute inset-0" style={photoStyle(image)} />
    <HeroOverlays />
    <div className="relative mx-auto max-w-3xl px-6 text-white">
      <Reveal><h2 className="text-4xl font-bold md:text-6xl" style={heading}>{s.headline}</h2></Reveal>
      <Reveal delay={0.1}><div className="mt-9 flex justify-center"><Cta label={s.ctaLabel} href={s.ctaHref} onNavigate={onNavigate} /></div></Reveal>
    </div>
  </section>
);

const Contact: FC<{ s: Extract<Section, { kind: "contact" }> }> = ({ s }) => (
  <section className="px-6 py-24 md:py-28">
    <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-2">
      <Reveal>
        <h2 className="text-4xl font-bold md:text-5xl" style={heading}>{s.title}</h2>
        {s.blurb && <p className="mt-5 max-w-sm text-lg opacity-75">{s.blurb}</p>}
        <div className="mt-8 space-y-3">
          {s.address && <p className="flex items-center gap-3"><MapPin size={18} style={{ color: "var(--s50-accent)" }} />{s.address}</p>}
          {s.email && <p className="flex items-center gap-3"><Mail size={18} style={{ color: "var(--s50-accent)" }} />{s.email}</p>}
          {s.phone && <p className="flex items-center gap-3"><Phone size={18} style={{ color: "var(--s50-accent)" }} />{s.phone}</p>}
        </div>
      </Reveal>
      {s.showForm && (
        <Reveal delay={0.1}>
          <SiteForm className="space-y-3 p-7" style={GLASS}>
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
    <footer className="px-6 py-14" style={{ borderTop: `1px solid ${hairline}` }}>
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 text-center md:flex-row md:justify-between md:text-left">
        <span className="text-xl font-semibold" style={heading}>{site.businessName}</span>
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-1">
          {site.nav.map((item) => (
            <a key={item.href} href={siteHref(onNavigate, item.href)} onClick={(e) => { if (item.href.startsWith("/")) { e.preventDefault(); onNavigate(item.href); } }} className="text-sm opacity-70 hover:opacity-100" style={{ color: "var(--s50-text)" }}>{item.label}</a>
          ))}
        </nav>
        <p className="text-xs opacity-55">&copy; {new Date().getFullYear()} {site.businessName}</p>
      </div>
    </footer>
  );
}

// ── the archetype ─────────────────────────────────────────────────────────────

export function Immersive({ site, page, ctx }: Props) {
  const onNavigate = ctx.onNavigate;
  const heroImg = page.sections.find((s) => s.kind === "hero")?.image?.url
    ?? page.sections.map((s) => ("image" in s ? (s as { image?: { url?: string } }).image?.url : undefined)).find(Boolean);
  return (
    <div>
      <FloatingNav site={site} path={page.path} onNavigate={onNavigate} />
      {/* Pull content up under the sticky translucent nav so the hero stays full-bleed. */}
      <main className="-mt-20 md:-mt-24">
        {page.sections.map((section, i) => {
          switch (section.kind) {
            case "hero": return <Hero key={i} s={section} site={site} onNavigate={onNavigate} />;
            case "pageHeader": return <PageHeader key={i} s={section} />;
            case "about": return <About key={i} s={section} businessName={site.businessName} />;
            case "features": return <Features key={i} s={section} />;
            case "services": return <Services key={i} s={section} onNavigate={onNavigate} />;
            case "gallery": return <Gallery key={i} s={section} />;
            case "faq": return <Faq key={i} s={section} />;
            case "cta": return <CtaPanel key={i} s={section} onNavigate={onNavigate} image={typeof heroImg === "string" ? heroImg : undefined} />;
            case "contact": return <Contact key={i} s={section} />;
            default: return null;
          }
        })}
      </main>
      <SocialBand site={site} />
      <MiniFooter site={site} onNavigate={onNavigate} />
    </div>
  );
}
