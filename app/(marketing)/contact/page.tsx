import type { Metadata } from "next";
import { Mail, MessageCircle, Clock, HelpCircle } from "lucide-react";
import Link from "next/link";
import { Section } from "@/components/marketing/section";
import { ContactForm } from "@/components/marketing/contact-form";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Start50 to order a service, ask about dedicated support, or report an account or payment problem.",
};

const whatsappHref = `https://wa.me/${site.whatsapp.replace(/[^0-9]/g, "")}`;

/** Text from the address bar, reduced to something safe to show in the form. */
const clean = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v)?.replace(/[^\p{L}\p{N} ,.:&()/'-]/gu, "").trim().slice(0, 120) || undefined;

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ order?: string | string[]; about?: string | string[] }> }) {
  const sp = await searchParams;
  const order = clean(sp.order);
  const about = clean(sp.about);
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="container relative py-14 text-center md:py-16">
          <h1 className="text-balance text-4xl text-white md:text-5xl">
            Let&apos;s <span className="text-gradient-brand">talk</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-white/75">
            Order a service, ask about dedicated support, or report an account or payment problem. For everything else, the help assistant answers at once.
          </p>
        </div>
        <div className="rule-brand" />
      </section>

      <Section tone="light">
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Form */}
          <div className="rounded-3xl border border-border bg-white p-6 md:p-8">
            <h2 className="text-xl text-navy">{order ? "Send your order request" : "Send us a message"}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {order
                ? "We confirm the details and the price, then send you a secure payment link. Nothing is charged until you agree."
                : "For how-to questions, the Help button at the bottom right answers at once."}
            </p>
            <div className="mt-6">
              <ContactForm order={order} about={about} />
            </div>
          </div>

          {/* Direct channels */}
          <div className="space-y-4">
            <a
              href={`mailto:${site.contactEmail}`}
              className="flex items-start gap-4 rounded-2xl border border-border bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-navy/5"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-gradient-soft text-white">
                <Mail className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold text-navy">Email</h3>
                <p className="text-sm text-muted-foreground">{site.contactEmail}</p>
              </div>
            </a>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-4 rounded-2xl border border-border bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-navy/5"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-navy text-gold">
                <MessageCircle className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold text-navy">WhatsApp</h3>
                <p className="text-sm text-muted-foreground">{site.whatsapp}</p>
              </div>
            </a>

            <div className="flex items-start gap-4 rounded-2xl border border-border bg-softwhite p-5">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-white text-violet">
                <Clock className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold text-navy">How support works</h3>
                <p className="text-sm text-muted-foreground">
                  Start50 is self-service, with an AI help assistant. There is no dedicated customer
                  service and no guaranteed response time. Dedicated support is a separate offering
                  for larger businesses.
                </p>
              </div>
            </div>

            <Link
              href="/faq"
              className="flex items-start gap-4 rounded-2xl border border-border bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-navy/5"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-violet/10 text-violet">
                <HelpCircle className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold text-navy">Quick answers</h3>
                <p className="text-sm text-muted-foreground">Check the FAQ — your question may already be answered.</p>
              </div>
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
