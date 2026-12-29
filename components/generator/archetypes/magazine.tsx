"use client";

/**
 * MAGAZINE archetype — an asymmetric editorial page architecture, not a recolour.
 *
 * Unlike the classic archetype (top nav → stacked centered bands → footer), this
 * lays the SAME GeneratedSite out as a design magazine: a masthead, a 12-column
 * grid with offset/overlapping blocks, kickers and index numbers, hairline rules,
 * a big pull-quote, a drop-cap lead, and text-link CTAs. It reads 60–70% different
 * from classic while using the same personality tokens (serif/sans, colours).
 */

import { siteHref, SiteForm } from "@/components/generator/site-runtime";
import { SocialBand } from "@/components/generator/social-band";
import { useState } from "react";
import type { FC, ReactNode } from "react";
import type { GeneratedSite, GeneratedPage, SiteSection } from "@/lib/generator/site-schema";
import {
  MDiv, MH1, MP, EASE, heading, GRADIENT, photoStyle, Reveal,
  ICONS, ServiceDetail, Logo, MapPin, Mail, Phone, ArrowRight,
} from "@/components/generator/templates/shared";
import { hairline, faintSurface, type VariantCtx } from "@/components/generator/variants/tokens";

type Props = { site: GeneratedSite; page: GeneratedPage; ctx: VariantCtx };
type Section = SiteSection;

// ── editorial atoms ─────────────────────────────────────────────────────────

const Rule = ({ className = "" }: { className?: string }) => (
  <div className={className} style={{ height: 1, background: hairline }} />
);

const Kicker = ({ children }: { children: ReactNode }) => (
  <span className="text-[11px] font-semibold uppercase tracking-[0.3em]" style={{ color: "var(--s50-accent)" }}>
    {children}
  </span>
);

const Index = ({ n }: { n: number }) => (
  <span className="block text-sm font-semibold tabular-nums tracking-widest" style={{ color: "var(--s50-accent)" }}>
    {String(n + 1).padStart(2, "0")}
  </span>
);

/** Editorial text link (used in place of buttons). */
function TextLink({ label, href, onNavigate, large }: { label: string; href: string; onNavigate: (h: string) => void; large?: boolean }) {
  return (
    <a
      href={siteHref(onNavigate, href)}
      onClick={(e) => { if (href.startsWith("/")) { e.preventDefault(); onNavigate(href); } }}
      className={`group inline-flex items-center gap-2 font-semibold ${large ? "text-base" : "text-sm"}`}
      style={{ color: "var(--s50-text)", borderBottom: "2px solid var(--s50-accent)", paddingBottom: 2 }}
    >
      {label}
      <ArrowRight size={large ? 18 : 15} className="transition-transform duration-300 group-hover:translate-x-1" style={{ color: "var(--s50-accent)" }} />
    </a>
  );
}

const CONTAINER = "mx-auto w-full max-w-[72rem] px-5 md:px-8";

// ── masthead nav ────────────────────────────────────────────────────────────

function Masthead({ site, path, onNavigate }: { site: GeneratedSite; path: string; onNavigate: (h: string) => void }) {
  return (
    <header className="relative z-20" style={{ background: "var(--s50-bg)" }}>
      <div className={`${CONTAINER} flex items-center justify-between py-3`}>
        <span className="text-[11px] uppercase tracking-[0.3em] opacity-60">{site.tagline ? truncate(site.tagline, 42) : " "}</span>
        <span className="hidden text-[11px] uppercase tracking-[0.3em] opacity-60 sm:block">Est. {new Date().getFullYear()}</span>
      </div>
      <Rule />
      <div className={`${CONTAINER} flex flex-col items-center gap-3 py-6 text-center`}>
        <Logo logo={site.logo} name={site.businessName} className="h-9 w-auto" />
        {!site.logo?.url && (
          <a href={siteHref(onNavigate, "/")} onClick={(e) => { e.preventDefault(); onNavigate("/"); }} className="text-3xl md:text-4xl" style={{ ...heading, letterSpacing: "0.02em" }}>
            {site.businessName}
          </a>
        )}
      </div>
      <Rule />
      <nav className={`${CONTAINER} flex flex-wrap items-center justify-center gap-x-7 gap-y-1 py-3`}>
        {site.nav.map((item) => {
          const active = item.href === path;
          return (
            <a
              key={item.href}
              href={siteHref(onNavigate, item.href)}
              onClick={(e) => { if (item.href.startsWith("/")) { e.preventDefault(); onNavigate(item.href); } }}
              className="text-xs font-semibold uppercase tracking-[0.18em] transition-opacity hover:opacity-100"
              style={{ opacity: active ? 1 : 0.55, color: active ? "var(--s50-accent)" : "var(--s50-text)" }}
            >
              {item.label}
            </a>
          );
        })}
      </nav>
      <div style={{ height: 2, background: "var(--s50-text)" }} />
    </header>
  );
}

function truncate(s: string, n: number) { return s.length > n ? s.slice(0, n - 1) + "…" : s; }

// ── section blocks ──────────────────────────────────────────────────────────

const Hero: FC<{ s: Extract<Section, { kind: "hero" }>; site: GeneratedSite; onNavigate: (h: string) => void }> = ({ s, site, onNavigate }) => (
  // Side-by-side editorial split: the headline + copy live in the LEFT columns, the image
  // in its OWN right column. Because they never share horizontal space, a long headline
  // can wrap freely without ever colliding with the image (the earlier full-width headline
  // + image pulled up under it overlapped on multi-line headlines). The headline size is
  // clamped so a long one scales down instead of overflowing.
  <section className={`${CONTAINER} pt-10 md:pt-16`}>
    <div className="grid items-end gap-8 md:grid-cols-12 md:gap-10">
      <Reveal className="md:col-span-7">
        <Kicker>{site.tagline ?? "Feature"}</Kicker>
        <MH1
          className="mt-5 text-[11vw] leading-[0.98] md:text-[clamp(2.75rem,5.2vw,4.75rem)]"
          style={{ ...heading }}
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}
        >
          {s.headline}
        </MH1>
        <MP className="mt-6 max-w-md text-lg leading-relaxed opacity-80">{s.subhead}</MP>
        <div className="mt-6 flex flex-wrap items-center gap-6">
          <TextLink label={s.ctaLabel} href={s.ctaHref} onNavigate={onNavigate} large />
          {site.nav[1] && <TextLink label={site.nav[1].label} href={site.nav[1].href} onNavigate={onNavigate} />}
        </div>
      </Reveal>
      <Reveal delay={0.15} y={40} className="md:col-span-5 md:col-start-8">
        <div className="relative aspect-[4/5] w-full overflow-hidden" style={{ borderRadius: 2 }}>
          <MDiv className="absolute inset-0" style={photoStyle(s.image?.url)} initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ duration: 14, ease: "easeOut" }} aria-label={s.image?.alt} />
        </div>
      </Reveal>
    </div>
  </section>
);

const PageHeader: FC<{ s: Extract<Section, { kind: "pageHeader" }> }> = ({ s }) => (
  <section className={`${CONTAINER} pt-10 md:pt-14`}>
    <Reveal>
      <Kicker>{s.subtitle ? "Overview" : "Page"}</Kicker>
      <h1 className="mt-4 max-w-4xl text-5xl leading-[1] md:text-7xl" style={heading}>{s.title}</h1>
      {s.subtitle && <p className="mt-5 max-w-xl text-lg opacity-75">{s.subtitle}</p>}
    </Reveal>
    {s.image?.url && (
      <Reveal delay={0.1} y={30}>
        <div className="mt-8 aspect-[21/9] w-full overflow-hidden" style={photoStyle(s.image.url)} aria-label={s.image.alt} />
      </Reveal>
    )}
  </section>
);

const About: FC<{ s: Extract<Section, { kind: "about" }>; businessName: string }> = ({ s, businessName }) => {
  const [first, ...rest] = s.body.split(/(?<=\.)\s+/);
  return (
    <section className={`${CONTAINER} py-16 md:py-24`}>
      <Rule className="mb-10" />
      <div className="grid gap-10 md:grid-cols-12">
        <Reveal className="md:col-span-4">
          <Kicker>{businessName}</Kicker>
          <h2 className="mt-4 text-4xl leading-[1.05] md:text-5xl" style={heading}>{s.title}</h2>
        </Reveal>
        <Reveal delay={0.1} className="md:col-span-7 md:col-start-6">
          <p className="text-lg leading-relaxed opacity-85">
            <span className="float-left mr-3 mt-1 font-semibold" style={{ ...heading, fontSize: "3.4rem", lineHeight: 0.8, color: "var(--s50-accent)" }}>
              {first.charAt(0)}
            </span>
            {first.slice(1)}
          </p>
          {rest.length > 0 && <p className="mt-4 text-lg leading-relaxed opacity-75">{rest.join(" ")}</p>}
        </Reveal>
      </div>
      {s.image?.url && (
        <Reveal delay={0.15} y={40}>
          <div className="mt-12 aspect-[16/7] w-full overflow-hidden" style={photoStyle(s.image.url)} aria-label={s.image.alt} />
        </Reveal>
      )}
    </section>
  );
};

const Features: FC<{ s: Extract<Section, { kind: "features" }> }> = ({ s }) => (
  <section className={`${CONTAINER} py-14 md:py-20`}>
    <Rule className="mb-10" />
    <div className="grid gap-10 md:grid-cols-12">
      <Reveal className="md:col-span-3">
        <h2 className="text-3xl leading-tight md:text-4xl" style={heading}>{s.title}</h2>
      </Reveal>
      <div className="md:col-span-8 md:col-start-5">
        {s.items.map((it, i) => {
          const I = (it.icon && ICONS[it.icon]) || null;
          return (
            <Reveal key={i} delay={i * 0.06}>
              <div className="grid grid-cols-[auto_1fr] gap-5 py-6" style={{ borderTop: i === 0 ? "none" : `1px solid ${hairline}` }}>
                <div className="pt-1"><Index n={i} /></div>
                <div>
                  <h3 className="flex items-center gap-2 text-xl font-semibold" style={heading}>
                    {I && <I size={18} style={{ color: "var(--s50-accent)" }} />}{it.title}
                  </h3>
                  <p className="mt-2 leading-relaxed opacity-70">{it.description}</p>
                </div>
              </div>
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
    <section className={`${CONTAINER} py-16 md:py-24`}>
      <Rule className="mb-8" />
      <Reveal>
        <div className="flex items-end justify-between gap-6">
          <h2 className="text-4xl leading-none md:text-6xl" style={heading}>{s.title}</h2>
          {s.intro && <p className="hidden max-w-xs text-sm opacity-70 md:block">{s.intro}</p>}
        </div>
      </Reveal>
      <div className="mt-10">
        {s.items.map((it, i) => (
          <Reveal key={i} delay={i * 0.05}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-5 py-6 text-left md:gap-8"
              style={{ borderTop: `1px solid ${hairline}` }}
            >
              <Index n={i} />
              <div className="min-w-0">
                <h3 className="truncate text-2xl font-semibold md:text-3xl" style={heading}>{it.name}</h3>
                <p className="mt-1 line-clamp-1 text-sm opacity-65">{it.description}</p>
              </div>
              <div className="flex items-center gap-4">
                {it.price && <span className="hidden text-sm font-semibold opacity-80 sm:block">{it.price}</span>}
                {it.image?.url && (
                  <div className="hidden h-16 w-24 shrink-0 overflow-hidden md:block" style={photoStyle(it.image.url)} aria-label={it.image.alt} />
                )}
                <ArrowRight size={18} className="shrink-0 transition-transform duration-300 group-hover:translate-x-1" style={{ color: "var(--s50-accent)" }} />
              </div>
            </button>
          </Reveal>
        ))}
        <div style={{ borderTop: `1px solid ${hairline}` }} />
      </div>
      <ServiceDetail item={open !== null ? s.items[open] : null} onClose={() => setOpen(null)} onNavigate={onNavigate} />
    </section>
  );
};

const Gallery: FC<{ s: Extract<Section, { kind: "gallery" }> }> = ({ s }) => (
  <section className={`${CONTAINER} py-14 md:py-20`}>
    <Rule className="mb-8" />
    <Reveal><Kicker>Gallery</Kicker><h2 className="mt-3 text-4xl md:text-5xl" style={heading}>{s.title}</h2></Reveal>
    <div className="mt-10 grid auto-rows-[120px] grid-cols-2 gap-3 md:auto-rows-[180px] md:grid-cols-4">
      {s.images.map((img, i) => {
        const span = i % 6 === 0 ? "col-span-2 row-span-2" : i % 5 === 0 ? "row-span-2" : "";
        return (
          <Reveal key={i} delay={i * 0.05} className={span}>
            <div className="h-full w-full overflow-hidden" style={photoStyle(img.url)} aria-label={img.alt} />
          </Reveal>
        );
      })}
    </div>
  </section>
);

const Faq: FC<{ s: Extract<Section, { kind: "faq" }> }> = ({ s }) => (
  <section className={`${CONTAINER} py-16 md:py-24`}>
    <Rule className="mb-10" />
    <div className="grid gap-10 md:grid-cols-12">
      <Reveal className="md:col-span-4"><Kicker>Questions</Kicker><h2 className="mt-3 text-3xl md:text-4xl" style={heading}>{s.title}</h2></Reveal>
      <div className="md:col-span-7 md:col-start-6">
        {s.items.map((f, i) => (
          <Reveal key={i} delay={i * 0.05}>
            <div className="grid grid-cols-[auto_1fr] gap-5 py-6" style={{ borderTop: `1px solid ${hairline}` }}>
              <Index n={i} />
              <div>
                <h3 className="text-lg font-semibold" style={heading}>{f.question}</h3>
                <p className="mt-2 leading-relaxed opacity-70">{f.answer}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const Cta: FC<{ s: Extract<Section, { kind: "cta" }>; onNavigate: (h: string) => void }> = ({ s, onNavigate }) => (
  <section className={`${CONTAINER} py-20 md:py-28`}>
    <div style={{ height: 2, background: "var(--s50-text)" }} />
    <Reveal>
      <h2 className="mx-auto mt-10 max-w-4xl text-center text-5xl leading-[1.02] md:text-7xl" style={heading}>{s.headline}</h2>
      <div className="mt-9 flex justify-center"><TextLink label={s.ctaLabel} href={s.ctaHref} onNavigate={onNavigate} large /></div>
    </Reveal>
    <div className="mt-10" style={{ height: 2, background: "var(--s50-text)" }} />
  </section>
);

const Contact: FC<{ s: Extract<Section, { kind: "contact" }> }> = ({ s }) => (
  <section className={`${CONTAINER} py-16 md:py-24`}>
    <Rule className="mb-10" />
    <div className="grid gap-10 md:grid-cols-12">
      <Reveal className="md:col-span-5">
        <Kicker>Contact</Kicker>
        <h2 className="mt-3 text-5xl leading-none md:text-6xl" style={heading}>{s.title}</h2>
        {s.blurb && <p className="mt-5 max-w-sm text-lg opacity-75">{s.blurb}</p>}
        <div className="mt-8 space-y-3">
          {s.address && <p className="flex items-center gap-3"><MapPin size={17} style={{ color: "var(--s50-accent)" }} />{s.address}</p>}
          {s.email && <p className="flex items-center gap-3"><Mail size={17} style={{ color: "var(--s50-accent)" }} />{s.email}</p>}
          {s.phone && <p className="flex items-center gap-3"><Phone size={17} style={{ color: "var(--s50-accent)" }} />{s.phone}</p>}
        </div>
      </Reveal>
      {s.showForm && (
        <Reveal delay={0.1} className="md:col-span-6 md:col-start-7">
          <SiteForm className="space-y-4">
            {["Your name", "Your email"].map((p) => (
              <input key={p} placeholder={p} className="w-full border-0 border-b bg-transparent px-0 py-3 text-base outline-none" style={{ borderColor: hairline, color: "var(--s50-text)" }} />
            ))}
            <textarea rows={4} placeholder="Message" className="w-full border-0 border-b bg-transparent px-0 py-3 text-base outline-none" style={{ borderColor: hairline, color: "var(--s50-text)" }} />
            <button type="button" className="mt-2 inline-flex items-center gap-2 text-base font-semibold" style={{ color: "var(--s50-text)", borderBottom: "2px solid var(--s50-accent)", paddingBottom: 2 }}>
              Send message <ArrowRight size={17} style={{ color: "var(--s50-accent)" }} />
            </button>
          </SiteForm>
        </Reveal>
      )}
    </div>
  </section>
);

/** A pull-quote built from the tagline — an editorial device, never a fake review. */
const PullQuote: FC<{ text: string }> = ({ text }) => (
  <section className="py-10 md:py-16" style={{ background: faintSurface }}>
    <div className={CONTAINER}>
      <Reveal>
        <p className="mx-auto max-w-4xl text-center text-3xl leading-snug md:text-5xl" style={heading}>
          <span style={{ color: "var(--s50-accent)" }}>&ldquo;</span>{text}<span style={{ color: "var(--s50-accent)" }}>&rdquo;</span>
        </p>
      </Reveal>
    </div>
  </section>
);

function Colophon({ site, onNavigate }: { site: GeneratedSite; onNavigate: (h: string) => void }) {
  return (
    <footer className="mt-10" style={{ background: "var(--s50-text)", color: "var(--s50-bg)" }}>
      <div className={`${CONTAINER} py-14`}>
        <div className="flex flex-col items-center gap-5 text-center">
          <span className="text-3xl md:text-4xl" style={{ ...heading, letterSpacing: "0.02em" }}>{site.businessName}</span>
          <nav className="flex flex-wrap justify-center gap-x-7 gap-y-1">
            {site.nav.map((item) => (
              <a key={item.href} href={siteHref(onNavigate, item.href)} onClick={(e) => { if (item.href.startsWith("/")) { e.preventDefault(); onNavigate(item.href); } }} className="text-xs font-semibold uppercase tracking-[0.18em] opacity-70 hover:opacity-100">
                {item.label}
              </a>
            ))}
          </nav>
          {site.footer?.text && <p className="max-w-md text-sm opacity-60">{site.footer.text}</p>}
          <p className="text-[11px] uppercase tracking-[0.25em] opacity-50">&copy; {new Date().getFullYear()} {site.businessName}</p>
        </div>
      </div>
    </footer>
  );
}

// ── the archetype ───────────────────────────────────────────────────────────

export function MagazineLayout({ site, page, ctx }: Props) {
  const onNavigate = ctx.onNavigate;
  // One editorial pull-quote per page, woven in after the first substantial block.
  let quoteUsed = false;
  return (
    <div>
      <Masthead site={site} path={page.path} onNavigate={onNavigate} />
      <main>
        {page.sections.map((section, i) => {
          const block = renderBlock(section, site, onNavigate);
          // Inject a pull-quote (from the tagline) once, after the about/first feature.
          const inject = !quoteUsed && site.tagline && (section.kind === "about" || section.kind === "features");
          if (inject) quoteUsed = true;
          return (
            <div key={i}>
              {block}
              {inject && <PullQuote text={site.tagline!} />}
            </div>
          );
        })}
      </main>
      <SocialBand site={site} />
      <Colophon site={site} onNavigate={onNavigate} />
    </div>
  );
}

function renderBlock(section: Section, site: GeneratedSite, onNavigate: (h: string) => void): ReactNode {
  switch (section.kind) {
    case "hero": return <Hero s={section} site={site} onNavigate={onNavigate} />;
    case "pageHeader": return <PageHeader s={section} />;
    case "about": return <About s={section} businessName={site.businessName} />;
    case "features": return <Features s={section} />;
    case "services": return <Services s={section} onNavigate={onNavigate} />;
    case "gallery": return <Gallery s={section} />;
    case "faq": return <Faq s={section} />;
    case "cta": return <Cta s={section} onNavigate={onNavigate} />;
    case "contact": return <Contact s={section} />;
    // testimonials: skipped in magazine (no fabricated reviews); the pull-quote covers the editorial need.
    default: return null;
  }
}
