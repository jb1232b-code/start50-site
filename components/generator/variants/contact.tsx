"use client";

import { SiteForm } from "@/components/generator/site-runtime";
import type { FC } from "react";
import type { SiteSection } from "@/lib/generator/site-schema";
import {
  MButton, Reveal, heading, GRADIENT, MapPin, Mail, Phone, ContactBlock,
} from "@/components/generator/templates/shared";
import type { SiteVariantProps } from "./tokens";
import { padY, hairline, faintSurface } from "./tokens";

type Contact = Extract<SiteSection, { kind: "contact" }>;
type P = SiteVariantProps<Contact>;

function Field({ placeholder }: { placeholder: string }) {
  return <input className="w-full px-4 py-3 text-sm" style={{ borderRadius: "var(--s50-radius)", background: "color-mix(in srgb, var(--s50-text) 5%, transparent)", border: `1px solid ${hairline}`, color: "var(--s50-text)" }} placeholder={placeholder} />;
}

function Details({ section }: { section: Contact }) {
  return (
    <div className="space-y-4">
      {section.address && <p className="flex items-center gap-3"><MapPin size={18} style={{ color: "var(--s50-primary)" }} />{section.address}</p>}
      {section.email && <p className="flex items-center gap-3"><Mail size={18} style={{ color: "var(--s50-primary)" }} />{section.email}</p>}
      {section.phone && <p className="flex items-center gap-3"><Phone size={18} style={{ color: "var(--s50-primary)" }} />{section.phone}</p>}
    </div>
  );
}

function Form() {
  return (
    <SiteForm className="space-y-3">
      <Field placeholder="Your name" />
      <Field placeholder="Your email" />
      <textarea rows={4} className="w-full px-4 py-3 text-sm" style={{ borderRadius: "var(--s50-radius)", background: "color-mix(in srgb, var(--s50-text) 5%, transparent)", border: `1px solid ${hairline}`, color: "var(--s50-text)" }} placeholder="Message" />
      <MButton type="button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="w-full py-3 font-semibold text-white" style={{ background: GRADIENT, borderRadius: "var(--s50-radius)" }}>Send message</MButton>
    </SiteForm>
  );
}

/** ct-split — details + form side by side (shared component). */
const CtSplit: FC<P> = ({ section, ctx }) => <ContactBlock section={section} onNavigate={ctx.onNavigate} />;

/** ct-centered — a single centered form with the details above it. */
const CtCentered: FC<P> = ({ section, ctx }) => (
  <section className={`px-6 ${padY(ctx.density)}`} style={{ background: faintSurface }}>
    <div className="mx-auto max-w-xl text-center">
      <Reveal><h2 className="text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
      {section.blurb && <Reveal delay={0.05}><p className="mt-4 text-lg opacity-75">{section.blurb}</p></Reveal>}
      {(section.address || section.email || section.phone) && (
        <Reveal delay={0.08}><div className="mt-8 flex flex-wrap justify-center gap-6 text-sm">
          {section.email && <span className="flex items-center gap-2"><Mail size={16} style={{ color: "var(--s50-primary)" }} />{section.email}</span>}
          {section.phone && <span className="flex items-center gap-2"><Phone size={16} style={{ color: "var(--s50-primary)" }} />{section.phone}</span>}
          {section.address && <span className="flex items-center gap-2"><MapPin size={16} style={{ color: "var(--s50-primary)" }} />{section.address}</span>}
        </div></Reveal>
      )}
      {section.showForm && <Reveal delay={0.12}><div className="mt-8 text-left"><Form /></div></Reveal>}
    </div>
  </section>
);

/** ct-mapside — form beside a details panel on a subtle map-grid backdrop (decorative). */
const CtMapside: FC<P> = ({ section, ctx }) => {
  void ctx;
  return (
    <section className={`px-6 ${padY(ctx.density)}`}>
      <div className="mx-auto max-w-6xl overflow-hidden" style={{ borderRadius: "var(--s50-radius)", border: `1px solid ${hairline}` }}>
        <div className="grid md:grid-cols-2">
          <div className="relative flex items-center p-8 md:p-12" style={{ background: "color-mix(in srgb, var(--s50-primary) 10%, var(--s50-bg))", backgroundImage: "linear-gradient(color-mix(in srgb, var(--s50-text) 6%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--s50-text) 6%, transparent) 1px, transparent 1px)", backgroundSize: "28px 28px" }}>
            <div>
              <h2 className="text-3xl font-bold md:text-4xl" style={heading}>{section.title}</h2>
              {section.blurb && <p className="mt-3 max-w-sm opacity-75">{section.blurb}</p>}
              <div className="mt-6"><Details section={section} /></div>
            </div>
          </div>
          <div className="p-8 md:p-12">{section.showForm ? <Form /> : <Details section={section} />}</div>
        </div>
      </div>
    </section>
  );
};

export const CONTACT_VARIANTS: Record<string, FC<P>> = {
  "ct-split": CtSplit,
  "ct-centered": CtCentered,
  "ct-mapside": CtMapside,
};
