"use client";

import { useState } from "react";
import type { FC } from "react";
import type { SiteSection } from "@/lib/generator/site-schema";
import {
  MButton, MDiv, Reveal, heading, GRADIENT, photoStyle, ICONS, Sparkles, ArrowRight,
  ServiceCards, ServiceDetail, type ServiceItem,
} from "@/components/generator/templates/shared";
import type { SiteVariantProps } from "./tokens";
import { padY, hairline, faintSurface } from "./tokens";

type Svc = Extract<SiteSection, { kind: "services" }>;
type P = SiteVariantProps<Svc>;

function Head({ section, center }: { section: Svc; center?: boolean }) {
  return (
    <>
      <Reveal><h2 className={`text-3xl font-bold md:text-5xl ${center ? "text-center" : ""}`} style={heading}>{section.title}</h2></Reveal>
      {section.intro && <Reveal delay={0.05}><p className={`mt-4 max-w-2xl text-lg opacity-75 ${center ? "mx-auto text-center" : ""}`}>{section.intro}</p></Reveal>}
    </>
  );
}

/** svc-cards — image cards that open a detail panel (shared component). */
const SvcCards: FC<P> = ({ section, ctx }) => (
  <section className={`px-6 ${padY(ctx.density)}`} style={{ background: faintSurface }}>
    <div className="mx-auto max-w-6xl">
      <Head section={section} center />
      <div className="mt-12"><ServiceCards section={section} onNavigate={ctx.onNavigate} /></div>
    </div>
  </section>
);

/** svc-rows — alternating image rows; each opens the detail panel. */
const SvcRows: FC<P> = ({ section, ctx }) => {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className={`px-6 ${padY(ctx.density)}`}>
      <div className="mx-auto max-w-6xl">
        <Head section={section} />
        <div className="mt-12 space-y-14">
          {section.items.map((it, i) => {
            const imgLeft = i % 2 === 0;
            const img = (
              <MDiv whileHover={{ scale: 1.01 }} className="aspect-[16/10] w-full overflow-hidden" style={{ borderRadius: "var(--s50-radius)", ...photoStyle(it.image?.url) }} aria-label={it.image?.alt} />
            );
            const txt = (
              <div>
                {it.price && <span className="text-sm font-bold" style={{ color: "var(--s50-accent)" }}>{it.price}</span>}
                <h3 className="mt-1 text-2xl font-bold md:text-3xl" style={heading}>{it.name}</h3>
                <p className="mt-3 leading-relaxed opacity-75">{it.description}</p>
                <button onClick={() => setOpen(i)} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: "var(--s50-primary)" }}>Learn more <ArrowRight size={15} /></button>
              </div>
            );
            return (
              <Reveal key={i} delay={0.04}>
                <div className="grid items-center gap-10 md:grid-cols-2">
                  {imgLeft ? <>{img}{txt}</> : <>{txt}{img}</>}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
      <ServiceDetail item={open !== null ? section.items[open] : null} onClose={() => setOpen(null)} onNavigate={ctx.onNavigate} />
    </section>
  );
};

/** svc-list — compact divided list, no images; opens detail. */
const SvcList: FC<P> = ({ section, ctx }) => {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className={`px-6 ${padY(ctx.density)}`}>
      <div className="mx-auto max-w-3xl">
        <Head section={section} center />
        <div className="mt-10 divide-y" style={{ borderColor: hairline }}>
          {section.items.map((it, i) => {
            const I = (it.icon && ICONS[it.icon]) || Sparkles;
            return (
              <Reveal key={i} delay={i * 0.04}>
                <button onClick={() => setOpen(i)} className="group flex w-full items-center gap-4 py-5 text-left">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center text-white" style={{ background: GRADIENT, borderRadius: "var(--s50-radius)" }}><I size={18} /></span>
                  <div className="flex-1">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-lg font-semibold" style={heading}>{it.name}</h3>
                      {it.price && <span className="shrink-0 font-semibold" style={{ color: "var(--s50-accent)" }}>{it.price}</span>}
                    </div>
                    <p className="mt-1 text-sm leading-relaxed opacity-70">{it.description}</p>
                  </div>
                  <ArrowRight size={16} className="opacity-40 transition group-hover:translate-x-1 group-hover:opacity-80" />
                </button>
              </Reveal>
            );
          })}
        </div>
      </div>
      <ServiceDetail item={open !== null ? section.items[open] : null} onClose={() => setOpen(null)} onNavigate={ctx.onNavigate} />
    </section>
  );
};

/** svc-masonry — staggered image tiles with name overlay; opens detail. */
const SvcMasonry: FC<P> = ({ section, ctx }) => {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className={`px-6 ${padY(ctx.density)}`} style={{ background: faintSurface }}>
      <div className="mx-auto max-w-6xl">
        <Head section={section} />
        <div className="mt-12 columns-1 gap-5 sm:columns-2 md:columns-3">
          {section.items.map((it, i) => (
            <Reveal key={i} delay={i * 0.05} className="mb-5 inline-block w-full">
              <MButton type="button" onClick={() => setOpen(i)} whileHover={{ y: -6 }} className="group relative block w-full overflow-hidden text-left" style={{ borderRadius: "var(--s50-radius)" }}>
                <div className={`w-full ${i % 3 === 0 ? "aspect-[3/4]" : "aspect-[4/3]"}`} style={photoStyle(it.image?.url)} aria-label={it.image?.alt} />
                <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 40%, rgba(0,0,0,.72))" }} />
                <div className="absolute inset-x-4 bottom-4 text-white">
                  <h3 className="text-lg font-semibold drop-shadow" style={heading}>{it.name}</h3>
                  {it.price && <p className="text-sm font-semibold text-white/85">{it.price}</p>}
                </div>
              </MButton>
            </Reveal>
          ))}
        </div>
      </div>
      <ServiceDetail item={open !== null ? section.items[open] : null} onClose={() => setOpen(null)} onNavigate={ctx.onNavigate} />
    </section>
  );
};

/** svc-pricing — a price-table grid (uses real prices where provided). */
const SvcPricing: FC<P> = ({ section, ctx }) => {
  const [open, setOpen] = useState<number | null>(null);
  const items: ServiceItem[] = section.items;
  return (
    <section className={`px-6 ${padY(ctx.density)}`}>
      <div className="mx-auto max-w-6xl">
        <Head section={section} center />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {items.map((it, i) => (
            <Reveal key={i} delay={i * 0.07}>
              <div className="flex h-full flex-col p-7" style={{ borderRadius: "var(--s50-radius)", background: "var(--s50-bg)", border: `1px solid ${hairline}`, boxShadow: "0 16px 44px -20px rgba(0,0,0,.25)" }}>
                <h3 className="text-xl font-semibold" style={heading}>{it.name}</h3>
                {it.price && <p className="mt-3 text-3xl font-extrabold" style={{ ...heading, color: "var(--s50-primary)" }}>{it.price}</p>}
                <p className="mt-3 flex-1 text-sm leading-relaxed opacity-70">{it.description}</p>
                <button onClick={() => setOpen(i)} className="mt-6 w-full py-3 text-sm font-semibold text-white" style={{ background: GRADIENT, borderRadius: "var(--s50-radius)" }}>Learn more</button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
      <ServiceDetail item={open !== null ? items[open] : null} onClose={() => setOpen(null)} onNavigate={ctx.onNavigate} />
    </section>
  );
};

export const SERVICE_VARIANTS: Record<string, FC<P>> = {
  "svc-cards": SvcCards,
  "svc-rows": SvcRows,
  "svc-list": SvcList,
  "svc-masonry": SvcMasonry,
  "svc-pricing": SvcPricing,
};
