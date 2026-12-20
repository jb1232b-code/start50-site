"use client";

import { useState } from "react";
import type { FC } from "react";
import type { SiteSection } from "@/lib/generator/site-schema";
import { MDiv, Reveal, heading } from "@/components/generator/templates/shared";
import type { SiteVariantProps } from "./tokens";
import { padY, hairline, faintSurface } from "./tokens";

/**
 * Testimonials. NOTE: the generator never fabricates testimonials (integrity rule);
 * these variants only render items a customer actually supplied, and the section is
 * omitted otherwise. Two honest presentations of real quotes.
 */
type Tst = Extract<SiteSection, { kind: "testimonials" }>;
type P = SiteVariantProps<Tst>;

const TstCards: FC<P> = ({ section, ctx }) => (
  <section className={`px-6 ${padY(ctx.density)}`} style={{ background: faintSurface }}>
    <div className="mx-auto max-w-5xl">
      <Reveal><h2 className="text-center text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {section.items.map((t, i) => (
          <Reveal key={i} delay={i * 0.08}>
            <figure className="h-full p-8" style={{ borderRadius: "var(--s50-radius)", background: "var(--s50-bg)", border: `1px solid ${hairline}`, boxShadow: "0 12px 40px -18px rgba(0,0,0,.18)" }}>
              <blockquote className="text-lg leading-relaxed" style={heading}>&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="mt-5 text-sm font-semibold">{t.author}{t.role && <span className="font-normal opacity-60"> · {t.role}</span>}</figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

/** tst-spotlight — one large quote at a time with simple dot navigation. */
const TstSpotlight: FC<P> = ({ section, ctx }) => {
  const [i, setI] = useState(0);
  const t = section.items[i] ?? section.items[0];
  return (
    <section className={`px-6 ${padY(ctx.density)}`}>
      <div className="mx-auto max-w-3xl text-center">
        <Reveal><h2 className="text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
        <MDiv key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="mt-10">
          <blockquote className="text-2xl leading-relaxed md:text-3xl" style={heading}>&ldquo;{t.quote}&rdquo;</blockquote>
          <p className="mt-6 text-sm font-semibold opacity-80">{t.author}{t.role && <span className="font-normal opacity-60"> · {t.role}</span>}</p>
        </MDiv>
        {section.items.length > 1 && (
          <div className="mt-8 flex justify-center gap-2">
            {section.items.map((_, k) => (
              <button key={k} onClick={() => setI(k)} aria-label={`Quote ${k + 1}`} className="h-2.5 w-2.5 rounded-full transition" style={{ background: k === i ? "var(--s50-primary)" : "color-mix(in srgb, var(--s50-text) 20%, transparent)" }} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export const TESTIMONIAL_VARIANTS: Record<string, FC<P>> = {
  "tst-cards": TstCards,
  "tst-spotlight": TstSpotlight,
};
