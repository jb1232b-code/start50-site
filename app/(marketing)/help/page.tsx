import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Rocket, CreditCard, Globe, Pencil, LifeBuoy, ShieldCheck } from "lucide-react";
import { Section, SectionHeading } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Help centre",
  description:
    "Self-service help for Start50: getting started, billing, hosting, editing your site, and the AI help assistant.",
};

const topics = [
  { icon: Rocket, title: "Getting started", body: "How to describe your idea, see your website and go live.", href: "/how-it-works" },
  { icon: CreditCard, title: "Billing & payments", body: "Prices, what's one-time vs recurring, and refunds.", href: "/legal/refunds" },
  { icon: Globe, title: "Hosting & domains", body: "Your Start50 address, hosting renewal, and your own domain (coming soon).", href: "/pricing" },
  { icon: Pencil, title: "Editing your site", body: "How to change words, photos, colours and pages by chat.", href: "/faq" },
  { icon: ShieldCheck, title: "Privacy & security", body: "How we handle your data and keep payments secure.", href: "/legal/privacy" },
  { icon: LifeBuoy, title: "Account or payment problem", body: "Something you cannot fix from your dashboard? Email us with your order number.", href: "/contact" },
];

export default function HelpPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="container relative py-14 text-center md:py-16">
          <h1 className="text-balance text-4xl text-white md:text-5xl">
            How can we <span className="text-gradient-brand">help?</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-white/75">
            Start50 is self-service. Browse the topics below, or ask the help assistant at the bottom right: it answers at once.
          </p>
        </div>
        <div className="rule-brand" />
      </section>

      <Section tone="light">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((t) => (
            <Link
              key={t.title}
              href={t.href}
              className="group rounded-2xl border border-border bg-white p-6 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-navy/5"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-gradient-soft text-white">
                <t.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-lg text-navy">{t.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t.body}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-violet opacity-0 transition-opacity group-hover:opacity-100">
                Open <ArrowRight className="size-4" />
              </span>
            </Link>
          ))}
        </div>

        <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-border bg-softwhite p-6 text-center">
          <h2 className="text-lg text-navy">How support works</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Start50 keeps prices low by being self-service: you manage everything from your dashboard, with an
            AI help assistant on every page. There is no dedicated customer service and no guaranteed response
            time. For an account or payment problem, email{" "}
            <a href={`mailto:${site.contactEmail}`} className="font-semibold text-violet hover:underline">
              {site.contactEmail}
            </a>
            . Dedicated support is a separate offering for larger businesses.
          </p>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
