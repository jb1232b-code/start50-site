"use client";

import type { FC } from "react";
import type { SiteSection } from "@/lib/generator/site-schema";
import { MH1, MP, heading, EASE, PageHeaderImage } from "@/components/generator/templates/shared";
import type { SiteVariantProps } from "./tokens";

type PH = Extract<SiteSection, { kind: "pageHeader" }>;
type P = SiteVariantProps<PH>;

/** ph-image — left-aligned title over a photo band (shared component). */
const PhImage: FC<P> = ({ section }) => <PageHeaderImage section={section} />;

/** ph-overlay — centered title overlaid on a photo band. */
const PhOverlay: FC<P> = ({ section }) => <PageHeaderImage section={section} center />;

/** ph-plain — a clean title block, no photo (minimal / corporate). */
const PhPlain: FC<P> = ({ section }) => (
  <section className="relative overflow-hidden px-6 pb-10 pt-20 md:pt-28">
    <div className="absolute inset-0 opacity-50" style={{ background: "radial-gradient(50% 70% at 20% 0%, color-mix(in srgb, var(--s50-primary) 14%, transparent), transparent 70%)" }} />
    <div className="relative mx-auto max-w-6xl">
      <MH1 className="text-4xl font-bold md:text-6xl" style={heading} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>{section.title}</MH1>
      {section.subtitle && <MP className="mt-4 max-w-xl text-lg opacity-70" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.12, ease: EASE }}>{section.subtitle}</MP>}
    </div>
  </section>
);

export const PAGE_HEADER_VARIANTS: Record<string, FC<P>> = {
  "ph-image": PhImage,
  "ph-overlay": PhOverlay,
  "ph-plain": PhPlain,
};
