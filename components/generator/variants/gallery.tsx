"use client";

import type { FC } from "react";
import type { SiteSection } from "@/lib/generator/site-schema";
import { MDiv, Reveal, heading, photoStyle } from "@/components/generator/templates/shared";
import type { SiteVariantProps } from "./tokens";
import { padY, faintSurface } from "./tokens";

type Gallery = Extract<SiteSection, { kind: "gallery" }>;
type P = SiteVariantProps<Gallery>;

function Title({ children }: { children: React.ReactNode }) {
  return <Reveal><h2 className="text-center text-3xl font-bold md:text-5xl" style={heading}>{children}</h2></Reveal>;
}

/** gal-grid — even responsive grid. */
const GalGrid: FC<P> = ({ section, ctx }) => (
  <section className={`px-6 ${padY(ctx.density)}`} style={{ background: faintSurface }}>
    <div className="mx-auto max-w-6xl">
      <Title>{section.title}</Title>
      <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3">
        {section.images.map((img, i) => (
          <Reveal key={i} delay={i * 0.05}>
            <MDiv whileHover={{ scale: 1.03 }} transition={{ duration: 0.3 }} className="aspect-[4/3] w-full overflow-hidden" style={{ borderRadius: "var(--s50-radius)" }}>
              <div className="h-full w-full" style={photoStyle(img.url)} aria-label={img.alt} />
            </MDiv>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

/** gal-masonry — staggered columns. */
const GalMasonry: FC<P> = ({ section, ctx }) => (
  <section className={`px-6 ${padY(ctx.density)}`}>
    <div className="mx-auto max-w-6xl">
      <Title>{section.title}</Title>
      <div className="mt-12 columns-2 gap-4 md:columns-3">
        {section.images.map((img, i) => (
          <Reveal key={i} delay={i * 0.04} className="mb-4 inline-block w-full">
            <MDiv whileHover={{ scale: 1.02 }} transition={{ duration: 0.3 }} className={`w-full overflow-hidden ${i % 3 === 0 ? "aspect-[3/4]" : i % 3 === 1 ? "aspect-square" : "aspect-[4/5]"}`} style={{ borderRadius: "var(--s50-radius)" }}>
              <div className="h-full w-full" style={photoStyle(img.url)} aria-label={img.alt} />
            </MDiv>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

/** gal-strip — a wide horizontally-scrolling strip of tall frames. */
const GalStrip: FC<P> = ({ section, ctx }) => (
  <section className={`${padY(ctx.density)}`}>
    <div className="mx-auto mb-10 max-w-6xl px-6"><Title>{section.title}</Title></div>
    <div className="flex snap-x gap-4 overflow-x-auto px-6 pb-4 [scrollbar-width:thin]">
      {section.images.map((img, i) => (
        <MDiv key={i} whileHover={{ scale: 1.02 }} transition={{ duration: 0.3 }} className="aspect-[3/4] w-72 shrink-0 snap-start overflow-hidden md:w-80" style={{ borderRadius: "var(--s50-radius)" }}>
          <div className="h-full w-full" style={photoStyle(img.url)} aria-label={img.alt} />
        </MDiv>
      ))}
    </div>
  </section>
);

export const GALLERY_VARIANTS: Record<string, FC<P>> = {
  "gal-grid": GalGrid,
  "gal-masonry": GalMasonry,
  "gal-strip": GalStrip,
};
