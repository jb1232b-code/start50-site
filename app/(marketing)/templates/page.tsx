import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeading } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";

export const metadata: Metadata = {
  title: "Templates",
  description:
    "Browse Start50 website styles by industry — restaurants, services, portfolios, stores and more. Pick a starting point and go live from $50.",
};

/** Industry starting points. Each routes into the builder pre-seeded. */
const templates = [
  { name: "Restaurant & café", slug: "restaurant", desc: "Menu, hours, location and bookings." },
  { name: "Professional services", slug: "services", desc: "Credibility, services and enquiries." },
  { name: "Online store", slug: "store", desc: "Products, pricing and checkout." },
  { name: "Portfolio", slug: "portfolio", desc: "Show your work and get hired." },
  { name: "Fitness & wellness", slug: "fitness", desc: "Classes, trainers and sign-ups." },
  { name: "Events & tickets", slug: "events", desc: "Dates, details and registrations." },
  { name: "Real estate", slug: "realestate", desc: "Listings, agents and viewings." },
  { name: "Personal brand", slug: "personal", desc: "A sharp landing page for you." },
  { name: "Startup / SaaS", slug: "startup", desc: "Pitch, features and sign-ups." },
];

export default function TemplatesPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="container relative py-14 text-center md:py-16">
          <h1 className="text-balance text-4xl text-white md:text-5xl">
            Start from a <span className="text-gradient-brand">proven style</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-white/75">
            Pick the starting point that fits your business. We tailor it to your content and brand —
            then you&apos;re live from $50.
          </p>
        </div>
        <div className="rule-brand" />
      </section>

      <Section tone="light">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((t) => (
            <Link
              key={t.name}
              href={`/build?industry=${encodeURIComponent(t.name)}`}
              className="group overflow-hidden rounded-2xl border border-border bg-white transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-navy/5"
            >
              {/* Real website preview in a browser frame */}
              <div className="overflow-hidden border-b border-border bg-neutral-100">
                <div className="flex items-center gap-1.5 border-b border-border bg-white px-3 py-2">
                  <span className="size-2 rounded-full bg-red-400" />
                  <span className="size-2 rounded-full bg-amber-400" />
                  <span className="size-2 rounded-full bg-emerald-400" />
                  <span className="ml-2 flex-1 truncate rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] text-neutral-400">
                    {t.slug}.start50.site
                  </span>
                </div>
                <div className="aspect-[16/9] overflow-hidden bg-neutral-100">
                  <img
                    src={`/templates/${t.slug}.jpg`}
                    alt={`${t.name} website example`}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              </div>
              <div className="p-5">
                <p className="font-semibold text-navy">{t.name}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{t.desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-violet">
                  Use this style <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-border bg-softwhite p-6 text-center">
          <p className="text-sm text-muted-foreground">
            A full, previewable template gallery is on the way. For now, pick a style above or just{" "}
            <Link href="/build" className="font-semibold text-violet hover:underline">
              describe your idea
            </Link>{" "}
            — we&apos;ll match you to the right starting point.
          </p>
        </div>
      </Section>

      <CtaBand
        title={<>Found a style you like?</>}
        subtitle="Describe your business and we'll tailor it — live from $50."
      />
    </>
  );
}
