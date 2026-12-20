"use client";

import type { FC } from "react";
import type { SiteSection } from "@/lib/generator/site-schema";
import {
  Reveal, heading, GRADIENT, ICONS, Check, FeatureGrid,
} from "@/components/generator/templates/shared";
import type { SiteVariantProps } from "./tokens";
import { padY, hairline } from "./tokens";

type Feat = Extract<SiteSection, { kind: "features" }>;
type P = SiteVariantProps<Feat>;

function Title({ children, center }: { children: React.ReactNode; center?: boolean }) {
  return <Reveal><h2 className={`text-3xl font-bold md:text-5xl ${center ? "text-center" : "max-w-2xl"}`} style={heading}>{children}</h2></Reveal>;
}

/** feat-grid — the premium icon card grid (reuses the shared component). */
const FeatGrid: FC<P> = ({ section, ctx }) => (
  <section className={`px-6 ${padY(ctx.density)}`}>
    <div className="mx-auto max-w-6xl">
      <Title>{section.title}</Title>
      <div className="mt-12"><FeatureGrid items={section.items} tone={ctx.tone} /></div>
    </div>
  </section>
);

/** feat-rows — icon + text rows, divided; calmer, more editorial. */
const FeatRows: FC<P> = ({ section, ctx }) => (
  <section className={`px-6 ${padY(ctx.density)}`}>
    <div className="mx-auto max-w-4xl">
      <Title>{section.title}</Title>
      <div className="mt-10 divide-y" style={{ borderColor: hairline }}>
        {section.items.map((it, i) => {
          const I = (it.icon && ICONS[it.icon]) || Check;
          return (
            <Reveal key={i} delay={i * 0.06}>
              <div className="flex items-start gap-5 py-6">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center text-white" style={{ background: GRADIENT, borderRadius: "var(--s50-radius)" }}><I size={22} /></span>
                <div>
                  <h3 className="text-xl font-semibold" style={heading}>{it.title}</h3>
                  <p className="mt-1.5 leading-relaxed opacity-70">{it.description}</p>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>
  </section>
);

/** feat-steps — big numbered steps (process / how-it-works). */
const FeatSteps: FC<P> = ({ section, ctx }) => (
  <section className={`px-6 ${padY(ctx.density)}`}>
    <div className="mx-auto max-w-6xl">
      <Title>{section.title}</Title>
      <div className="mt-12 grid gap-8 md:grid-cols-3">
        {section.items.map((it, i) => (
          <Reveal key={i} delay={i * 0.08}>
            <div className="relative">
              <span className="bg-clip-text text-6xl font-extrabold text-transparent" style={{ ...heading, backgroundImage: GRADIENT }}>{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 text-xl font-semibold" style={heading}>{it.title}</h3>
              <p className="mt-2 leading-relaxed opacity-70">{it.description}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

/** feat-band — a horizontal highlight band (titles emphasised, no fabricated metrics). */
const FeatBand: FC<P> = ({ section, ctx }) => (
  <section className={`px-6 ${padY(ctx.density)}`}>
    <div className="mx-auto max-w-6xl overflow-hidden px-8 py-12 md:py-14" style={{ background: "color-mix(in srgb, var(--s50-primary) 8%, var(--s50-bg))", borderRadius: "var(--s50-radius)", border: `1px solid ${hairline}` }}>
      <Title center>{section.title}</Title>
      <div className="mt-10 grid gap-8 md:grid-cols-4 md:gap-0 md:divide-x" style={{ borderColor: hairline }}>
        {section.items.slice(0, 4).map((it, i) => (
          <Reveal key={i} delay={i * 0.07}>
            <div className="px-6 text-center">
              <h3 className="text-lg font-bold" style={{ ...heading, color: "var(--s50-primary)" }}>{it.title}</h3>
              <p className="mt-2 text-sm leading-relaxed opacity-70">{it.description}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export const FEATURE_VARIANTS: Record<string, FC<P>> = {
  "feat-grid": FeatGrid,
  "feat-rows": FeatRows,
  "feat-steps": FeatSteps,
  "feat-band": FeatBand,
};
