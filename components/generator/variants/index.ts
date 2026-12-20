import type { FC } from "react";
import type { SectionKind } from "@/lib/generator/site-schema";
import { NAV_VARIANTS, type NavProps } from "./nav";
import { FOOTER_VARIANTS, type FooterProps } from "./footer";
import { HERO_VARIANTS } from "./hero";
import { PAGE_HEADER_VARIANTS } from "./page-header";
import { ABOUT_VARIANTS } from "./about";
import { SERVICE_VARIANTS } from "./services";
import { FEATURE_VARIANTS } from "./features";
import { GALLERY_VARIANTS } from "./gallery";
import { TESTIMONIAL_VARIANTS } from "./testimonials";
import { FAQ_VARIANTS } from "./faq";
import { CONTACT_VARIANTS } from "./contact";
import { CTA_VARIANTS } from "./cta";

/**
 * Variant dispatch: maps a (section kind, variant id) to its component. The union
 * of section props differs per kind, so the per-kind maps are typed loosely here
 * (FC<any>) and the renderer passes the correctly-typed section at the call site —
 * the Director only ever pairs a kind with a variant id registered for that kind.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyFC = FC<any>;

const SECTION_MAPS: Record<SectionKind, Record<string, AnyFC>> = {
  hero: HERO_VARIANTS,
  pageHeader: PAGE_HEADER_VARIANTS,
  about: ABOUT_VARIANTS,
  services: SERVICE_VARIANTS,
  features: FEATURE_VARIANTS,
  gallery: GALLERY_VARIANTS,
  testimonials: TESTIMONIAL_VARIANTS,
  faq: FAQ_VARIANTS,
  contact: CONTACT_VARIANTS,
  cta: CTA_VARIANTS,
};

/** Component for a section kind + chosen variant id, falling back to the kind's first. */
export function sectionVariantComponent(kind: SectionKind, id: string | undefined): AnyFC {
  const map = SECTION_MAPS[kind];
  return (id && map[id]) || Object.values(map)[0];
}

export function navVariantComponent(id: string | undefined): FC<NavProps> {
  return (id && NAV_VARIANTS[id]) || Object.values(NAV_VARIANTS)[0];
}

export function footerVariantComponent(id: string | undefined): FC<FooterProps> {
  return (id && FOOTER_VARIANTS[id]) || Object.values(FOOTER_VARIANTS)[0];
}
