import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Section } from "@/components/marketing/section";
import { legalDocs, getLegalDoc } from "@/lib/content/legal";

export function generateStaticParams() {
  return Object.keys(legalDocs).map((doc) => ({ doc }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ doc: string }>;
}): Promise<Metadata> {
  const { doc } = await params;
  const d = getLegalDoc(doc);
  if (!d) return { title: "Legal" };
  return { title: d.title, description: d.intro, robots: { index: true, follow: true } };
}

const relatedLinks = [
  { title: "Terms", href: "/legal/terms" },
  { title: "Privacy", href: "/legal/privacy" },
  { title: "Refunds", href: "/legal/refunds" },
  { title: "Acceptable use", href: "/legal/acceptable-use" },
  { title: "Domain terms", href: "/legal/domain-terms" },
  { title: "Cookies", href: "/legal/cookies" },
];

export default async function LegalPage({
  params,
}: {
  params: Promise<{ doc: string }>;
}) {
  const { doc } = await params;
  const d = getLegalDoc(doc);
  if (!d) notFound();

  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="container relative py-12 md:py-16">
          <div className="mx-auto max-w-3xl">
            <h1 className="text-3xl text-white md:text-5xl">{d.title}</h1>
            <p className="mt-3 text-sm text-white/60">Last updated: {d.updated}</p>
          </div>
        </div>
        <div className="rule-brand" />
      </section>

      <Section tone="light">
        <div className="mx-auto max-w-3xl">
          <p className="text-[15px] leading-relaxed text-muted-foreground">{d.intro}</p>

          {d.sections.map((s) => (
            <div key={s.heading} className="mt-8">
              <h2 className="text-xl text-navy">{s.heading}</h2>
              {s.paras?.map((p, i) => (
                <p key={i} className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                  {p}
                </p>
              ))}
              {s.list && (
                <ul className="mt-3 space-y-2">
                  {s.list.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-[15px] leading-relaxed text-muted-foreground">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-violet" /> {item}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          <div className="mt-12 rounded-2xl border border-border bg-softwhite p-6">
            <p className="text-xs text-muted-foreground">
              These policies are provided in good faith for a small digital-services business and are
              not legal advice. Start50 is in active development and not yet processing live orders.
            </p>
          </div>

          <div className="mt-8 border-t border-border pt-6">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Other policies
            </p>
            <div className="flex flex-wrap gap-2">
              {relatedLinks
                .filter((l) => l.href !== `/legal/${doc}`)
                .map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="rounded-full border border-border bg-white px-4 py-1.5 text-sm font-medium text-navy transition-colors hover:border-violet hover:text-violet"
                  >
                    {l.title}
                  </Link>
                ))}
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
