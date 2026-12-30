import type { Metadata } from "next";
import { Mail, Clock, HelpCircle } from "lucide-react";
import { WhatsAppIcon } from "@/components/brand/whatsapp-icon";
import Link from "next/link";
import { Section } from "@/components/marketing/section";
import { ContactForm } from "@/components/marketing/contact-form";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Start50 to order a service, ask about dedicated support, make a sales enquiry, or report an account or payment problem.",
};

const salesMail = `mailto:${site.contactEmail}?subject=${encodeURIComponent("Sales enquiry")}`;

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
            <div id="sales" className="scroll-mt-28 rounded-2xl border border-border bg-white p-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-violet">Sales enquiries</p>
              <h3 className="mt-1 font-semibold text-navy">Talk to sales</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Buying for a larger business, or need something that is not in the catalogue?
              </p>
              <div className="mt-4 flex items-center gap-3">
                <a
                  href={salesMail}
                  aria-label="Email sales"
                  title="Email sales"
                  className="group inline-flex flex-col items-center gap-1.5 text-xs font-semibold text-navy"
                >
                  <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-brand-gradient-soft text-white shadow-sm transition-all group-hover:-translate-y-0.5 group-hover:shadow-lg group-hover:shadow-navy/15">
                    <Mail className="size-6" />
                  </span>
                  Email
                </a>
                <a
                  href="/go/sales-whatsapp"
                  target="_blank"
                  rel="nofollow noopener noreferrer"
                  aria-label="Message sales on WhatsApp"
                  title="Message sales on WhatsApp"
                  className="group inline-flex flex-col items-center gap-1.5 text-xs font-semibold text-navy"
                >
                  <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-[#25D366] text-white shadow-sm transition-all group-hover:-translate-y-0.5 group-hover:shadow-lg group-hover:shadow-navy/15">
                    <WhatsAppIcon className="size-7" />
                  </span>
                  WhatsApp
                </a>
              </div>
              <p className="mt-4 rounded-xl bg-softwhite px-3 py-2 text-xs text-neutral-600">
                <strong className="font-semibold text-navy">For sales enquiries only.</strong> This is not a support line. For help with your website, use the Help button at the bottom right.
              </p>
            </div>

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
