"use client";

/**
 * SIDE-RAIL archetype — a fixed vertical navigation rail on the left, with the
 * content scrolling in the column beside it. No top app-bar at all: the menu lives
 * down the side (the "menu on the side" KM asked for), the wordmark sits at the top
 * of the rail and a small colophon at its foot. Content is left-aligned in a reading
 * column rather than centered bands. Best for studio / luxe / minimal. Same data,
 * ~60–70% different architecture.
 */

import { siteHref, SiteForm } from "@/components/generator/site-runtime";
import { SocialBand } from "@/components/generator/social-band";
import { useState } from "react";
import type { FC, ReactNode } from "react";
import type { GeneratedSite, GeneratedPage, SiteSection } from "@/lib/generator/site-schema";
import {
  MDiv, MH1, MP, EASE, heading, photoStyle, Reveal, Eyebrow, Cta,
  ICONS, ServiceDetail, Logo, MapPin, Mail, Phone, ArrowRight, GRADIENT,
} from "@/components/generator/templates/shared";
import { hairline, faintSurface, type VariantCtx } from "@/components/generator/variants/tokens";

type Props = { site: GeneratedSite; page: GeneratedPage; ctx: VariantCtx };
type Section = SiteSection;

const COL = "mx-auto w-full max-w-3xl px-6 md:px-10";

// ── the fixed vertical rail ───────────────────────────────────────────────────

function Rail({ site, path, onNavigate }: { site: GeneratedSite; path: string; onNavigate: (h: string) => void }) {
  return (
    <aside
      className="sticky top-0 z-40 hidden h-[100dvh] w-[17rem] shrink-0 flex-col justify-between px-8 py-10 md:flex"
      style={{ borderRight: `1px solid ${hairline}`, background: faintSurface }}
    >
      <div>
        <a href={siteHref(onNavigate, "/")} onClick={(e) => { e.preventDefault(); onNavigate("/"); }} className="flex items-center gap-2">
          <Logo logo={site.logo} name={site.businessName} className="h-8 w-auto" />
          {!site.logo?.url && <span className="text-xl font-semibold leading-tight" style={heading}>{site.businessName}</span>}
        </a>
        {site.tagline && <p className="mt-3 text-sm leading-snug opacity-60">{site.tagline}</p>}
      </div>
      <nav className="flex flex-col gap-1">
        {site.nav.map((item) => {
          const active = item.href === path;
          return (
            <a
              key={item.href}
              href={siteHref(onNavigate, item.href)}
              onClick={(e) => { if (item.href.startsWith("/")) { e.preventDefault(); onNavigate(item.href); } }}
              className="group flex items-center gap-3 py-2 text-sm font-medium transition-opacity"
              style={{ opacity: active ? 1 : 0.6, color: active ? "var(--s50-accent)" : "var(--s50-text)" }}
            >
              <span className="h-px w-5 transition-all group-hover:w-8" style={{ background: active ? "var(--s50-accent)" : "currentColor" }} />
              {item.label}
            </a>
          );
        })}
      </nav>
      <div className="text-xs leading-relaxed opacity-50">
        <p>&copy; {new Date().getFullYear()}</p>
        <p>{site.businessName}</p>
      </div>
    </aside>
  );
}

/** Mobile top bar (the rail collapses off-canvas below md). */
function MobileBar({ site, path, onNavigate }: { site: GeneratedSite; path: string; onNavigate: (h: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="sticky top-0 z-40 md:hidden" style={{ background: "var(--s50-bg)", borderBottom: `1px solid ${hairline}` }}>
      <div className="flex items-center justify-between px-5 py-3">
        <a href={siteHref(onNavigate, "/")} onClick={(e) => { e.preventDefault(); onNavigate("/"); }} className="flex items-center gap-2">
          <Logo logo={site.logo} name={site.businessName} className="h-7 w-auto" />
          {!site.logo?.url && <span className="text-lg font-semibold" style={heading}>{site.businessName}</span>}
        </a>
        <button type="button" aria-label="Menu" onClick={() => setOpen((v) => !v)} style={{ color: "var(--s50-text)" }}><span className="text-xl leading-none">☰</span></button>
      </div>
      {open && (
        <nav className="px-5 pb-3">
          {site.nav.map((item) => (
            <a key={item.href} href={siteHref(onNavigate, item.href)} onClick={(e) => { if (item.href.startsWith("/")) { e.preventDefault(); onNavigate(item.href); setOpen(false); } }} className="block py-2 text-sm font-medium" style={{ opacity: item.href === path ? 1 : 0.7, color: item.href === path ? "var(--s50-accent)" : "var(--s50-text)" }}>{item.label}</a>
          ))}
        </nav>
      )}
    </div>
  );
}

// ── left-aligned section blocks ───────────────────────────────────────────────

const Hero: FC<{ s: Extract<Section, { kind: "hero" }>; site: GeneratedSite; onNavigate: (h: string) => void }> = ({ s, site, onNavigate }) => (
  <section className="pb-16 pt-16 md:pb-24 md:pt-28">
    <div className={COL}>
      <Reveal><Eyebrow>{site.tagline ?? site.businessName}</Eyebrow></Reveal>
      <MH1 className="mt-5 text-5xl font-bold leading-[1.02] md:text-7xl" style={heading} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.85, ease: EASE }}>{s.headline}</MH1>
      <MP className="mt-6 max-w-xl text-lg leading-relaxed opacity-80" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.15, ease: EASE }}>{s.subhead}</MP>
      <div className="mt-8"><Cta label={s.ctaLabel} href={s.ctaHref} onNavigate={onNavigate} /></div>
    </div>
    {s.image?.url && (
      <Reveal delay={0.1} y={40}>
        <div className="mx-auto mt-14 w-full max-w-5xl px-6 md:px-10">
          <div className="aspect-[16/8] w-full overflow-hidden" style={{ borderRadius: "var(--s50-radius)", ...photoStyle(s.image.url) }} aria-label={s.image.alt} />
        </div>
      </Reveal>
    )}
  </section>
);

const PageHeader: FC<{ s: Extract<Section, { kind: "pageHeader" }> }> = ({ s }) => (
  <section className="pb-12 pt-16 md:pt-24">
    <div className={COL}>
      <Reveal>
        <Eyebrow>{s.subtitle ? "Overview" : "Page"}</Eyebrow>
        <h1 className="mt-4 text-5xl font-bold leading-[1.02] md:text-6xl" style={heading}>{s.title}</h1>
        {s.subtitle && <p className="mt-4 max-w-xl text-lg opacity-75">{s.subtitle}</p>}
      </Reveal>
    </div>
    {s.image?.url && (
      <div className="mx-auto mt-10 w-full max-w-5xl px-6 md:px-10">
        <Reveal y={30}><div className="aspect-[21/9] w-full overflow-hidden" style={{ borderRadius: "var(--s50-radius)", ...photoStyle(s.image.url) }} aria-label={s.image.alt} /></Reveal>
      </div>
    )}
  </section>
);

const About: FC<{ s: Extract<Section, { kind: "about" }>; businessName: string }> = ({ s, businessName }) => (
  <section className="py-16 md:py-20">
    <div className={COL}>
      <Reveal>
        <Eyebrow>{businessName}</Eyebrow>
        <h2 className="mt-4 text-3xl font-bold md:text-5xl" style={heading}>{s.title}</h2>
        <p className="mt-6 text-lg leading-relaxed opacity-80">{s.body}</p>
      </Reveal>
      {s.image?.url && (
        <Reveal delay={0.1} y={30}>
          <div className="mt-10 aspect-[16/9] w-full overflow-hidden" style={{ borderRadius: "var(--s50-radius)", ...photoStyle(s.image.url) }} aria-label={s.image.alt} />
        </Reveal>
      )}
    </div>
  </section>
);

const Features: FC<{ s: Extract<Section, { kind: "features" }> }> = ({ s }) => (
  <section className="py-16 md:py-20">
    <div className={COL}>
      <Reveal><h2 className="text-3xl font-bold md:text-4xl" style={heading}>{s.title}</h2></Reveal>
      <div className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2">
        {s.items.map((it, i) => {
          const I = (it.icon && ICONS[it.icon]) || null;
          return (
            <Reveal key={i} delay={i * 0.06}>
              {I && <span className="inline-flex h-11 w-11 items-center justify-center text-white" style={{ background: GRADIENT, borderRadius: "var(--s50-radius)" }}><I size={20} /></span>}
              <h3 className="mt-4 text-lg font-semibold" style={heading}>{it.title}</h3>
              <p className="mt-2 leading-relaxed opacity-70">{it.description}</p>
            </Reveal>
          );
        })}
      </div>
    </div>
  </section>
);

const Services: FC<{ s: Extract<Section, { kind: "services" }>; onNavigate: (h: string) => void }> = ({ s, onNavigate }) => {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="py-16 md:py-20">
      <div className={COL}>
        <Reveal>
          <h2 className="text-3xl font-bold md:text-5xl" style={heading}>{s.title}</h2>
          {s.intro && <p className="mt-4 max-w-xl text-lg opacity-75">{s.intro}</p>}
        </Reveal>
        <div className="mt-10">
          {s.items.map((it, i) => (
            <Reveal key={i} delay={i * 0.05}>
              <button type="button" onClick={() => setOpen(i)} className="group flex w-full items-center gap-5 py-5 text-left" style={{ borderTop: `1px solid ${hairline}` }}>
                {it.image?.url && <div className="hidden h-16 w-16 shrink-0 overflow-hidden sm:block" style={{ borderRadius: "var(--s50-radius)", ...photoStyle(it.image.url) }} aria-label={it.image.alt} />}
                <div className="min-w-0 flex-1">
                  <h3 className="text-xl font-semibold" style={heading}>{it.name}</h3>
                  <p className="mt-1 line-clamp-1 text-sm opacity-65">{it.description}</p>
                </div>
                {it.price && <span className="hidden text-sm font-semibold opacity-80 sm:block">{it.price}</span>}
                <ArrowRight size={18} className="shrink-0 transition-transform duration-300 group-hover:translate-x-1" style={{ color: "var(--s50-accent)" }} />
              </button>
            </Reveal>
          ))}
          <div style={{ borderTop: `1px solid ${hairline}` }} />
        </div>
      </div>
      <ServiceDetail item={open !== null ? s.items[open] : null} onClose={() => setOpen(null)} onNavigate={onNavigate} />
    </section>
  );
};

const Gallery: FC<{ s: Extract<Section, { kind: "gallery" }> }> = ({ s }) => (
  <section className="py-16 md:py-20">
    <div className="mx-auto w-full max-w-5xl px-6 md:px-10">
      <Reveal><h2 className="text-3xl font-bold md:text-5xl" style={heading}>{s.title}</h2></Reveal>
      <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3">
        {s.images.map((img, i) => (
          <Reveal key={i} delay={i * 0.05}>
            <div className={`w-full overflow-hidden ${i % 5 === 0 ? "row-span-2 aspect-[3/4]" : "aspect-square"}`} style={{ borderRadius: "var(--s50-radius)", ...photoStyle(img.url) }} aria-label={img.alt} />
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const Faq: FC<{ s: Extract<Section, { kind: "faq" }> }> = ({ s }) => (
  <section className="py-16 md:py-20">
    <div className={COL}>
      <Reveal><h2 className="text-3xl font-bold md:text-4xl" style={heading}>{s.title}</h2></Reveal>
      <div className="mt-8 space-y-3">
        {s.items.map((f, i) => (
          <Reveal key={i} delay={i * 0.04}>
            <details className="group py-4" style={{ borderBottom: `1px solid ${hairline}` }}>
              <summary className="flex cursor-pointer items-center justify-between font-semibold" style={heading}>{f.question}<span className="text-xl opacity-60 transition group-open:rotate-45" style={{ color: "var(--s50-accent)" }}>+</span></summary>
              <p className="mt-3 leading-relaxed opacity-70">{f.answer}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const CtaSection: FC<{ s: Extract<Section, { kind: "cta" }>; onNavigate: (h: string) => void }> = ({ s, onNavigate }) => (
  <section className="py-16 md:py-20">
    <div className={COL}>
      <Reveal>
        <div className="overflow-hidden p-10 md:p-14" style={{ borderRadius: "var(--s50-radius)", background: GRADIENT, color: "#fff" }}>
          <h2 className="max-w-2xl text-3xl font-bold md:text-5xl" style={heading}>{s.headline}</h2>
          <div className="mt-8">
            <a href={siteHref(onNavigate, s.ctaHref)} onClick={(e) => { if (s.ctaHref.startsWith("/")) { e.preventDefault(); onNavigate(s.ctaHref); } }} className="inline-flex items-center gap-2 bg-white px-8 py-3.5 font-semibold" style={{ color: "var(--s50-primary)", borderRadius: "var(--s50-radius)" }}>{s.ctaLabel} <ArrowRight size={18} /></a>
          </div>
        </div>
      </Reveal>
    </div>
  </section>
);

const Contact: FC<{ s: Extract<Section, { kind: "contact" }> }> = ({ s }) => (
  <section className="py-16 md:py-20">
    <div className={COL}>
      <Reveal>
        <h2 className="text-3xl font-bold md:text-5xl" style={heading}>{s.title}</h2>
        {s.blurb && <p className="mt-4 max-w-md text-lg opacity-75">{s.blurb}</p>}
      </Reveal>
      <div className="mt-8 space-y-3">
        {s.address && <p className="flex items-center gap-3"><MapPin size={18} style={{ color: "var(--s50-accent)" }} />{s.address}</p>}
        {s.email && <p className="flex items-center gap-3"><Mail size={18} style={{ color: "var(--s50-accent)" }} />{s.email}</p>}
        {s.phone && <p className="flex items-center gap-3"><Phone size={18} style={{ color: "var(--s50-accent)" }} />{s.phone}</p>}
      </div>
      {s.showForm && (
        <Reveal delay={0.1}>
          <SiteForm className="mt-8 max-w-lg space-y-3">
            {["Your name", "Your email"].map((p) => (
              <input key={p} placeholder={p} className="w-full px-4 py-3 text-sm outline-none" style={{ borderRadius: "var(--s50-radius)", background: "color-mix(in srgb, var(--s50-text) 5%, transparent)", border: `1px solid ${hairline}`, color: "var(--s50-text)" }} />
            ))}
            <textarea rows={4} placeholder="Message" className="w-full px-4 py-3 text-sm outline-none" style={{ borderRadius: "var(--s50-radius)", background: "color-mix(in srgb, var(--s50-text) 5%, transparent)", border: `1px solid ${hairline}`, color: "var(--s50-text)" }} />
            <button type="button" className="py-3 pl-1 font-semibold" style={{ color: "var(--s50-accent)" }}>Send message →</button>
          </SiteForm>
        </Reveal>
      )}
    </div>
  </section>
);

function renderBlock(section: Section, site: GeneratedSite, onNavigate: (h: string) => void): ReactNode {
  switch (section.kind) {
    case "hero": return <Hero s={section} site={site} onNavigate={onNavigate} />;
    case "pageHeader": return <PageHeader s={section} />;
    case "about": return <About s={section} businessName={site.businessName} />;
    case "features": return <Features s={section} />;
    case "services": return <Services s={section} onNavigate={onNavigate} />;
    case "gallery": return <Gallery s={section} />;
    case "faq": return <Faq s={section} />;
    case "cta": return <CtaSection s={section} onNavigate={onNavigate} />;
    case "contact": return <Contact s={section} />;
    default: return null;
  }
}

// ── the archetype ─────────────────────────────────────────────────────────────

export function SideRail({ site, page, ctx }: Props) {
  const onNavigate = ctx.onNavigate;
  return (
    <div>
      <MobileBar site={site} path={page.path} onNavigate={onNavigate} />
      <div className="md:flex md:items-start">
        <Rail site={site} path={page.path} onNavigate={onNavigate} />
        <div className="min-w-0 flex-1">
          <MDiv key={page.path} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
            {page.sections.map((section, i) => <div key={i}>{renderBlock(section, site, onNavigate)}</div>)}
            <SocialBand site={site} />
          </MDiv>
        </div>
      </div>
    </div>
  );
}
