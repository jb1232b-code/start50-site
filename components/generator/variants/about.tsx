"use client";

import type { FC } from "react";
import type { SiteSection } from "@/lib/generator/site-schema";
import { Reveal, Eyebrow, heading, photoStyle, AboutSplit } from "@/components/generator/templates/shared";
import type { SiteVariantProps } from "./tokens";
import { padY } from "./tokens";

type About = Extract<SiteSection, { kind: "about" }>;
type P = SiteVariantProps<About>;

const AboutRight: FC<P> = ({ section, site }) => <AboutSplit section={section} businessName={site.businessName} imageRight />;
const AboutLeft: FC<P> = ({ section, site }) => <AboutSplit section={section} businessName={site.businessName} imageRight={false} />;

/** about-stacked — centered story, optional wide image beneath. */
const AboutStacked: FC<P> = ({ section, site, ctx }) => (
  <section className={`px-6 ${padY(ctx.density)}`}>
    <div className="mx-auto max-w-3xl text-center">
      <Reveal>
        <Eyebrow>{site.businessName}</Eyebrow>
        <h2 className="mt-4 text-3xl font-bold md:text-5xl" style={heading}>{section.title}</h2>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed opacity-75">{section.body}</p>
      </Reveal>
    </div>
    {section.image?.url && (
      <Reveal className="mx-auto mt-12 max-w-5xl">
        <div className="h-80 w-full overflow-hidden md:h-[26rem]" style={{ borderRadius: "var(--s50-radius)", ...photoStyle(section.image.url) }} aria-label={section.image.alt} />
      </Reveal>
    )}
  </section>
);

export const ABOUT_VARIANTS: Record<string, FC<P>> = {
  "about-right": AboutRight,
  "about-left": AboutLeft,
  "about-stacked": AboutStacked,
};
