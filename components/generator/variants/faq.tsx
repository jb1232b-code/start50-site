"use client";

import type { FC } from "react";
import type { SiteSection } from "@/lib/generator/site-schema";
import { Reveal, heading, FaqList } from "@/components/generator/templates/shared";
import type { SiteVariantProps } from "./tokens";
import { padY, hairline } from "./tokens";

type Faq = Extract<SiteSection, { kind: "faq" }>;
type P = SiteVariantProps<Faq>;

/** faq-accordion — the shared single-column accordion. */
const FaqAccordion: FC<P> = ({ section }) => <FaqList section={section} />;

/** faq-twocol — questions laid out in two columns (no accordion, scannable). */
const FaqTwoCol: FC<P> = ({ section, ctx }) => (
  <section className={`px-6 ${padY(ctx.density)}`}>
    <div className="mx-auto max-w-6xl">
      <Reveal><h2 className="text-center text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2></Reveal>
      <div className="mt-12 grid gap-x-12 gap-y-8 md:grid-cols-2">
        {section.items.map((f, i) => (
          <Reveal key={i} delay={i * 0.04}>
            <div className="border-t pt-5" style={{ borderColor: hairline }}>
              <h3 className="font-semibold" style={heading}>{f.question}</h3>
              <p className="mt-2 leading-relaxed opacity-70">{f.answer}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export const FAQ_VARIANTS: Record<string, FC<P>> = {
  "faq-accordion": FaqAccordion,
  "faq-twocol": FaqTwoCol,
};
