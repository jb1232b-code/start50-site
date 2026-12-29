"use client";

import { siteHref, SiteForm, type Navigate } from "@/components/generator/site-runtime";
import { useState } from "react";
import type { CSSProperties, FC, ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Coffee, Sun, Heart, Star, Check, MapPin, Mail, Phone,
  Sparkles, Leaf, Clock, Shield, Zap, Users, ArrowRight, type LucideIcon,
} from "lucide-react";
import type { SiteSection, Theme } from "@/lib/generator/site-schema";
import { optimizedUrl } from "@/lib/generator/img-url";

/**
 * Shared, skin-agnostic primitives for all generated-site templates.
 *
 * A "template" (skin) is a full look — its own layout and section treatments —
 * that renders the SAME GeneratedSite data. These helpers (motion, theme tokens,
 * scroll reveal, the service cards + detail modal) are reused across skins so a
 * new look is cheap to add. That's what breaks the one-template treadmill.
 */

// framer-motion's MotionStyle is structurally incompatible with React.CSSProperties
// in TS; these loose aliases let us pass plain CSSProperties as `style`.
export const MDiv = motion["div"] as unknown as FC<any>;
export const MA = motion["a"] as unknown as FC<any>;
export const MButton = motion["button"] as unknown as FC<any>;
export const MSpan = motion["span"] as unknown as FC<any>;
export const MH1 = motion["h1"] as unknown as FC<any>;
export const MP = motion["p"] as unknown as FC<any>;
export const MMain = motion["main"] as unknown as FC<any>;

/** Brand logo image for a site header. Returns null when the site has no logo,
 *  so each skin can fall back to its own text wordmark. */
export function Logo({ logo, name, className }: { logo?: { url: string; alt?: string }; name: string; className?: string }) {
  if (!logo?.url) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={optimizedUrl(logo.url, 400)} alt={logo.alt ?? name} className={className ?? "h-10 w-auto"} />;
}

export { MapPin, Mail, Phone, ArrowRight, Sparkles, Check };

export const ICONS: Record<string, LucideIcon> = {
  coffee: Coffee, sun: Sun, heart: Heart, star: Star, check: Check,
  sparkles: Sparkles, leaf: Leaf, clock: Clock, shield: Shield, zap: Zap, users: Users,
};

// Reference loaded next/font CSS variables (app/fonts.ts), not literal names.
export const HEADING_FONT: Record<Theme["font"], string> = {
  sans: "var(--font-display), ui-sans-serif, system-ui, sans-serif",
  serif: "var(--font-serif), 'Playfair Display', Georgia, serif",
  modern: "var(--font-grotesk), var(--font-display), ui-sans-serif, sans-serif",
  playful: "var(--font-poppins), var(--font-display), ui-sans-serif, sans-serif",
};
export const RADIUS: Record<Theme["radius"], string> = { none: "2px", soft: "14px", round: "28px" };
export const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

/** Sets the CSS variables every skin reads. `over` lets a skin force its own bg/text. */
export function themeVars(theme: Theme, over?: { bg?: string; text?: string }): CSSProperties {
  return {
    ["--s50-primary" as string]: theme.primary,
    ["--s50-accent" as string]: theme.accent,
    ["--s50-bg" as string]: over?.bg ?? theme.background,
    ["--s50-text" as string]: over?.text ?? theme.text,
    ["--s50-radius" as string]: RADIUS[theme.radius],
    ["--s50-heading" as string]: HEADING_FONT[theme.font],
    fontFamily: "var(--font-sans), ui-sans-serif, system-ui, sans-serif",
    background: "var(--s50-bg)",
    color: "var(--s50-text)",
  };
}

// Weight + tracking come from the personality (tokens.ts → --s50-heading-*), so a
// serif display renders lighter/airier and a grotesk tighter/heavier — the inline
// fontWeight intentionally overrides any hardcoded font-bold className on headings.
export const heading: CSSProperties = {
  fontFamily: "var(--s50-heading)",
  fontWeight: "var(--s50-heading-weight, 700)" as unknown as CSSProperties["fontWeight"],
  letterSpacing: "var(--s50-heading-tracking, -0.02em)",
};
export const GRADIENT = "linear-gradient(135deg, var(--s50-primary), var(--s50-accent))";

export function photoStyle(url?: string, width?: number): CSSProperties {
  const opt = optimizedUrl(url, width);
  if (opt) return { backgroundImage: `url(${opt})`, backgroundSize: "cover", backgroundPosition: "center" };
  return { background: GRADIENT };
}

export function Reveal({ children, delay = 0, y = 30, className = "" }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <MDiv className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-70px" }} transition={{ duration: 0.65, delay, ease: EASE }}>
      {children}
    </MDiv>
  );
}

export function Eyebrow({ children, light }: { children: ReactNode; light?: boolean }) {
  return <span className="text-xs font-semibold uppercase tracking-[0.24em]" style={{ color: light ? "rgba(255,255,255,.8)" : "var(--s50-accent)" }}>{children}</span>;
}

/** Layered blended-gradient wash for legibility + brand colour over hero photos. */
export function HeroOverlays() {
  return (
    <>
      <div className="absolute inset-0" style={{ background: "linear-gradient(0deg, rgba(0,0,0,.80), rgba(0,0,0,.15))" }} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(120deg, color-mix(in srgb, var(--s50-primary) 60%, transparent), transparent 55%)", mixBlendMode: "multiply" }} />
      <div className="absolute inset-0" style={{ background: "radial-gradient(70% 60% at 85% 12%, color-mix(in srgb, var(--s50-accent) 42%, transparent), transparent 70%)" }} />
    </>
  );
}

/** A gradient-text accent span used for section titles / wordmarks. */
export function GradientText({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return <span className={`bg-clip-text text-transparent ${className}`} style={{ backgroundImage: GRADIENT, ...style }}>{children}</span>;
}

export function Cta({ label, href, onNavigate, variant = "solid" }: { label: string; href: string; onNavigate: (h: string) => void; variant?: "solid" | "ghost" }) {
  const solid: CSSProperties = { background: GRADIENT, borderRadius: "var(--s50-radius)" };
  // The outline button takes the colour of the text around it: white over a photo or dark
  // surface, dark on a light page. (It used to be white always — invisible on light pages.)
  const ghost: CSSProperties = { border: "1px solid color-mix(in srgb, currentColor 45%, transparent)", borderRadius: "var(--s50-radius)" };
  return (
    <MA href={siteHref(onNavigate, href)} onClick={(e: React.MouseEvent) => { if (href.startsWith("/")) { e.preventDefault(); onNavigate(href); } }} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className={`inline-flex items-center gap-2 px-8 py-3.5 font-semibold ${variant === "solid" ? "text-white" : ""}`} style={variant === "solid" ? solid : ghost}>
      {label} <ArrowRight size={18} />
    </MA>
  );
}

export type ServicesData = Extract<SiteSection, { kind: "services" }>;
export type FeaturesData = Extract<SiteSection, { kind: "features" }>;

/**
 * Premium feature cards: gradient glow, large gradient icon tile, hover lift.
 * `tone` adapts the surface for light or dark skins so every look stays designed.
 */
export function FeatureGrid({ items, tone = "light" }: { items: FeaturesData["items"]; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  const surface = dark ? "color-mix(in srgb, var(--s50-primary) 10%, #15151d)" : "#ffffff";
  const border = dark ? "1px solid color-mix(in srgb, #ffffff 12%, transparent)" : "1px solid color-mix(in srgb, var(--s50-text) 8%, transparent)";
  const shadow = dark ? "0 16px 40px -18px rgba(0,0,0,.6)" : "0 16px 44px -16px rgba(0,0,0,.18)";
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {items.map((it, i) => {
        const I = (it.icon && ICONS[it.icon]) || Check;
        return (
          <Reveal key={i} delay={i * 0.08}>
            <MDiv whileHover={{ y: -8 }} transition={{ duration: 0.3, ease: EASE }} className="group relative h-full overflow-hidden p-8" style={{ borderRadius: "var(--s50-radius)", background: surface, border, boxShadow: shadow }}>
              <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-25 blur-2xl transition duration-500 group-hover:opacity-50" style={{ background: GRADIENT }} />
              <span className="relative inline-flex h-14 w-14 items-center justify-center text-white shadow-lg" style={{ background: GRADIENT, borderRadius: "var(--s50-radius)" }}><I size={24} /></span>
              <h3 className="relative mt-6 text-xl font-semibold" style={heading}>{it.title}</h3>
              <p className="relative mt-2 leading-relaxed opacity-70">{it.description}</p>
            </MDiv>
          </Reveal>
        );
      })}
    </div>
  );
}

// ─── Tone-agnostic section renderers (theme-variable driven; adapt to any skin) ──
type PageHeaderData = Extract<SiteSection, { kind: "pageHeader" }>;
type AboutData = Extract<SiteSection, { kind: "about" }>;
type GalleryData = Extract<SiteSection, { kind: "gallery" }>;
type FaqData = Extract<SiteSection, { kind: "faq" }>;
type ContactData = Extract<SiteSection, { kind: "contact" }>;
type CtaData = Extract<SiteSection, { kind: "cta" }>;

const hairline = "color-mix(in srgb, var(--s50-text) 12%, transparent)";
const faintSurface = "color-mix(in srgb, var(--s50-text) 4%, var(--s50-bg))";

export function PageHeaderImage({ section, center }: { section: PageHeaderData; center?: boolean }) {
  return (
    <section className="relative flex min-h-[48vh] items-center overflow-hidden">
      <MDiv className="absolute inset-0" style={photoStyle(section.image?.url)} initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 12, ease: "easeOut" }} />
      <HeroOverlays />
      <div className={`relative mx-auto w-full max-w-6xl px-6 py-20 text-white ${center ? "text-center" : ""}`}>
        <MH1 className="text-4xl font-bold md:text-6xl" style={heading} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>{section.title}</MH1>
        {section.subtitle && <MP className={`mt-4 max-w-xl text-lg text-white/85 ${center ? "mx-auto" : ""}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15, ease: EASE }}>{section.subtitle}</MP>}
      </div>
    </section>
  );
}

export function AboutSplit({ section, businessName, imageRight = true }: { section: AboutData; businessName: string; imageRight?: boolean }) {
  const img = <Reveal y={40}><div className="aspect-[4/5] w-full overflow-hidden" style={{ borderRadius: "var(--s50-radius)", ...photoStyle(section.image?.url) }} aria-label={section.image?.alt} /></Reveal>;
  const txt = (
    <Reveal delay={0.1}>
      <Eyebrow>{businessName}</Eyebrow>
      <h2 className="mt-4 text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2>
      <p className="mt-5 text-lg leading-relaxed opacity-75">{section.body}</p>
    </Reveal>
  );
  return (
    <section className="px-6 py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-14 md:grid-cols-2">
        {imageRight ? <>{txt}{img}</> : <>{img}{txt}</>}
      </div>
    </section>
  );
}

export function GalleryGrid({ section }: { section: GalleryData }) {
  return (
    <section className="px-6 py-24" style={{ background: faintSurface }}>
      <div className="mx-auto max-w-6xl">
        <Reveal><h2 className="text-center text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
        <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-3">
          {section.images.map((img, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <MDiv whileHover={{ scale: 1.03 }} transition={{ duration: 0.3 }} className={`w-full overflow-hidden ${i % 5 === 0 ? "row-span-2 aspect-[3/4]" : "aspect-[4/3]"}`} style={{ borderRadius: "var(--s50-radius)" }}>
                <div className="h-full w-full" style={photoStyle(img.url)} aria-label={img.alt} />
              </MDiv>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FaqList({ section }: { section: FaqData }) {
  return (
    <section className="px-6 py-24">
      <div className="mx-auto max-w-3xl">
        <Reveal><h2 className="text-center text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
        <div className="mt-10 space-y-3">
          {section.items.map((f, i) => (
            <Reveal key={i} delay={i * 0.04}>
              <details className="group p-5" style={{ borderRadius: "var(--s50-radius)", background: faintSurface, border: `1px solid ${hairline}` }}>
                <summary className="flex cursor-pointer items-center justify-between font-semibold" style={heading}>{f.question}<span className="text-xl opacity-60 transition group-open:rotate-45" style={{ color: "var(--s50-accent)" }}>+</span></summary>
                <p className="mt-3 leading-relaxed opacity-70">{f.answer}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ContactBlock({ section, onNavigate }: { section: ContactData; onNavigate: (h: string) => void }) {
  void onNavigate;
  return (
    <section className="px-6 py-24" style={{ background: faintSurface }}>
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
              <SiteForm className="space-y-3">
                {["Your name", "Your email"].map((p) => <input key={p} className="w-full px-4 py-3 text-sm" style={{ borderRadius: "var(--s50-radius)", background: "color-mix(in srgb, var(--s50-text) 5%, transparent)", border: `1px solid ${hairline}`, color: "var(--s50-text)" }} placeholder={p} />)}
                <textarea rows={4} className="w-full px-4 py-3 text-sm" style={{ borderRadius: "var(--s50-radius)", background: "color-mix(in srgb, var(--s50-text) 5%, transparent)", border: `1px solid ${hairline}`, color: "var(--s50-text)" }} placeholder="Message" />
                <MButton type="button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="w-full py-3 font-semibold text-white" style={{ background: GRADIENT, borderRadius: "var(--s50-radius)" }}>Send message</MButton>
              </SiteForm>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}

export function CtaBand({ section, onNavigate }: { section: CtaData; onNavigate: (h: string) => void }) {
  return (
    <section className="px-6 py-20">
      <div className="relative mx-auto max-w-6xl overflow-hidden px-8 py-20 text-center text-white md:py-24" style={{ background: GRADIENT, borderRadius: "var(--s50-radius)" }}>
        <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(60% 80% at 20% 20%, rgba(255,255,255,.35), transparent 60%)" }} />
        <div className="relative mx-auto max-w-3xl">
          <Reveal><h2 className="text-4xl font-bold md:text-6xl" style={heading}>{section.headline}</h2></Reveal>
          <Reveal delay={0.1}>
            <div className="mt-9 flex justify-center">
              <MA href={siteHref(onNavigate, section.ctaHref)} onClick={(e: React.MouseEvent) => { if (section.ctaHref.startsWith("/")) { e.preventDefault(); onNavigate(section.ctaHref); } }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} className="inline-flex items-center gap-2 bg-white px-9 py-4 font-semibold" style={{ color: "var(--s50-primary)", borderRadius: "var(--s50-radius)" }}>{section.ctaLabel} <ArrowRight size={18} /></MA>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/**
 * Service cards (image + name + price + short copy) that open an animated detail
 * panel with the photo, a rich explanation, and a contact CTA. Theme-driven, so it
 * sits inside any skin — the skin supplies the surrounding section title/wrapper.
 */
export type ServiceItem = ServicesData["items"][number];

/** The animated detail panel for one service — shared across every skin. */
export function ServiceDetail({ item, onClose, onNavigate }: { item: ServiceItem | null; onClose: () => void; onNavigate: (h: string) => void }) {
  return (
    <AnimatePresence>
      {item && (
        <MDiv className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} style={{ background: "rgba(0,0,0,.55)", backdropFilter: "blur(4px)" }}>
          <MDiv onClick={(e: React.MouseEvent) => e.stopPropagation()} initial={{ y: 40, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto" style={{ borderRadius: "var(--s50-radius)", background: "var(--s50-bg)", color: "var(--s50-text)" }}>
            <div className="relative h-56 w-full overflow-hidden md:h-72">
              <div className="h-full w-full" style={photoStyle(item.image?.url)} aria-label={item.image?.alt} />
              <HeroOverlays />
              <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur transition hover:bg-black/60">✕</button>
              <div className="absolute bottom-5 left-6 right-6 text-white">
                <h3 className="text-2xl font-bold md:text-3xl" style={heading}>{item.name}</h3>
                {item.price && <p className="mt-1 font-semibold text-white/90">{item.price}</p>}
              </div>
            </div>
            <div className="p-6 md:p-8">
              <p className="whitespace-pre-line text-base leading-relaxed opacity-80">{item.details || item.description}</p>
              <div className="mt-7"><Cta label="Enquire about this" href="/contact" onNavigate={Object.assign((h: string) => { onClose(); onNavigate(h); }, { base: (onNavigate as Navigate).base })} /></div>
            </div>
          </MDiv>
        </MDiv>
      )}
    </AnimatePresence>
  );
}

export function ServiceCards({ section, onNavigate }: { section: ServicesData; onNavigate: (h: string) => void }) {
  const [open, setOpen] = useState<number | null>(null);
  const active = open !== null ? section.items[open] : null;
  return (
    <>
      <div className="grid gap-7 md:grid-cols-3">
        {section.items.map((it, i) => {
          const I = (it.icon && ICONS[it.icon]) || Sparkles;
          return (
            <Reveal key={i} delay={i * 0.07}>
              <MButton
                type="button"
                onClick={() => setOpen(i)}
                whileHover={{ y: -10 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="group relative flex h-full w-full flex-col overflow-hidden text-left"
                style={{ borderRadius: "var(--s50-radius)", background: "var(--s50-bg)", border: "1px solid color-mix(in srgb, var(--s50-text) 9%, transparent)", boxShadow: "0 16px 44px -12px rgba(0,0,0,.28)" }}
              >
                {/* image with scrim + title overlaid + price badge — premium editorial card */}
                <div className="relative h-56 w-full overflow-hidden">
                  <div className="absolute inset-0 transition duration-700 ease-out group-hover:scale-[1.08]" style={photoStyle(it.image?.url)} aria-label={it.image?.alt} />
                  {!it.image?.url && <span className="absolute inset-0 flex items-center justify-center text-white/90"><I size={40} /></span>}
                  <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 38%, rgba(0,0,0,.72))" }} />
                  <div className="absolute inset-x-0 bottom-0 h-1 opacity-0 transition group-hover:opacity-100" style={{ background: GRADIENT }} />
                  {it.price && (
                    <span className="absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold text-white shadow-lg backdrop-blur-sm" style={{ background: "color-mix(in srgb, var(--s50-primary) 88%, transparent)" }}>{it.price}</span>
                  )}
                  <h3 className="absolute inset-x-4 bottom-3 text-xl font-semibold text-white drop-shadow" style={heading}>{it.name}</h3>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="flex-1 text-sm leading-relaxed opacity-70">{it.description}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: "var(--s50-accent)" }}>
                    Learn more <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </div>
              </MButton>
            </Reveal>
          );
        })}
      </div>

      <ServiceDetail item={active} onClose={() => setOpen(null)} onNavigate={onNavigate} />
    </>
  );
}
