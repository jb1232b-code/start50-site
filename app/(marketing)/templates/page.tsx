import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";
import { TemplateThumb } from "@/components/marketing/template-thumb";
import { TEMPLATES, filterTemplates, templateThumb, LAYOUT_LABEL } from "@/lib/catalog/templates";
import { listSampleIndustries } from "@/lib/db/records";
import { PERSONALITIES, PERSONALITY_KEYS, type PersonalityKey } from "@/lib/generator/personalities";
import { PALETTES, getPalette } from "@/lib/generator/palettes";

export const metadata: Metadata = {
  title: "Website templates",
  description: "Browse Start50 website templates by industry, look and layout. Pick one, add your details, and go live from $50.",
};
export const dynamic = "force-dynamic";

const PER_PAGE = 48;
type SP = { q?: string; category?: string; look?: string; layout?: string; colour?: string; page?: string };

export default async function TemplatesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  // Only templates whose industry has a sample site can be previewed — list just those, so
  // the count on this page is always what a visitor can actually open.
  const ready = await listSampleIndustries();
  const available = TEMPLATES.filter((t) => ready.has(t.industry));
  const availableIds = new Set(available.map((t) => t.id));
  const results = filterTemplates(sp).filter((t) => availableIds.has(t.id));

  const pages = Math.max(1, Math.ceil(results.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, parseInt(sp.page ?? "1", 10) || 1));
  const shown = results.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const cats = new Map<string, { label: string; n: number }>();
  for (const t of available) { const c = cats.get(t.category) ?? { label: t.categoryLabel, n: 0 }; c.n++; cats.set(t.category, c); }
  const qs = (over: Partial<SP>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...sp, ...over })) if (v) p.set(k, String(v));
    const out = p.toString();
    return out ? `/templates?${out}` : "/templates";
  };
  const field = "rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-navy";

  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="container relative py-14 text-center md:py-16">
          <h1 className="text-balance text-4xl text-white md:text-5xl">
            {available.length.toLocaleString()} <span className="text-gradient-brand">website templates</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-white/75">
            Pick a template, tell us about your business, and your site is written, illustrated and live in minutes — from $50.
          </p>
          <p className="mx-auto mt-4 max-w-xl text-sm text-white/80">
            Don&apos;t see one you like? You don&apos;t need a template.{" "}
            <Link href="/build" className="font-semibold text-gold underline-offset-2 hover:underline">Describe your business in a sentence</Link>{" "}
            and we design it for you. Either way, you can change colours, wording and pages by chat afterwards.
          </p>
        </div>
        <div className="rule-brand" />
      </section>

      <Section tone="light">
        <form method="get" action="/templates" className="mb-6 flex flex-wrap items-center gap-2">
          <input name="q" defaultValue={sp.q ?? ""} placeholder="Search — bakery, dentist, minimal…" className={`${field} min-w-[220px] flex-1`} />
          <select name="category" defaultValue={sp.category ?? ""} className={field}>
            <option value="">All categories</option>
            {[...cats.entries()].sort((a, b) => a[1].label.localeCompare(b[1].label)).map(([id, c]) => (
              <option key={id} value={id}>{c.label} ({c.n})</option>
            ))}
          </select>
          <select name="look" defaultValue={sp.look ?? ""} className={field}>
            <option value="">Any look</option>
            {PERSONALITY_KEYS.map((k) => <option key={k} value={k}>{PERSONALITIES[k].name}</option>)}
          </select>
          <select name="layout" defaultValue={sp.layout ?? ""} className={field}>
            <option value="">Any layout</option>
            {Object.entries(LAYOUT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select name="colour" defaultValue={sp.colour ?? ""} className={field}>
            <option value="">Any colour</option>
            <option value="original">Original</option>
            {PALETTES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button type="submit" className="rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white">Search</button>
          {(sp.q || sp.category || sp.look || sp.layout || sp.colour) && <Link href="/templates" className="text-sm font-semibold text-violet hover:underline">Clear</Link>}
        </form>

        <p className="mb-4 text-sm text-neutral-500">
          {results.length.toLocaleString()} template{results.length === 1 ? "" : "s"}
          {pages > 1 ? ` · page ${page} of ${pages}` : ""}
        </p>

        {shown.length === 0 ? (
          <div className="rounded-2xl border border-border bg-white p-10 text-center text-neutral-500">
            Nothing matches that search. <Link href="/templates" className="font-semibold text-violet hover:underline">See all templates</Link> or{" "}
            <Link href="/build" className="font-semibold text-violet hover:underline">describe your business</Link> and we&apos;ll design one for you.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {shown.map((t) => (
              <div key={t.id} className="group overflow-hidden rounded-2xl border border-border bg-white transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-navy/5">
                <Link href={`/t/${encodeURIComponent(t.id)}`} className="block aspect-[16/10] overflow-hidden border-b border-border bg-neutral-100">
                  <TemplateThumb src={templateThumb(t.id)} alt={`${t.name} — ${t.industryLabel} website template`} />
                </Link>
                <div className="p-4">
                  <p className="font-bold text-navy">{t.name}</p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {t.industryLabel} · {PERSONALITIES[t.look as PersonalityKey]?.name ?? t.look} · {LAYOUT_LABEL[t.layout] ?? t.layout} · {getPalette(t.palette)?.name ?? "Original"}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Link href={`/t/${encodeURIComponent(t.id)}`} className="flex-1 rounded-lg border border-neutral-300 px-3 py-1.5 text-center text-xs font-semibold text-navy hover:bg-neutral-50">Preview</Link>
                    <Link href={`/build?template=${encodeURIComponent(t.id)}`} className="flex-1 rounded-lg bg-gold px-3 py-1.5 text-center text-xs font-bold text-navy hover:brightness-105">Use template</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 flex flex-col items-center justify-between gap-3 rounded-2xl border border-border bg-white p-6 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-semibold text-navy">Not quite what you had in mind?</p>
            <p className="mt-1 text-sm text-neutral-600">Skip the templates and describe your business. We design a site just for you, and you can still change anything by chat.</p>
          </div>
          <Link href="/build" className="shrink-0 rounded-full bg-gold px-5 py-2.5 text-sm font-bold text-navy hover:brightness-105">Describe my business →</Link>
        </div>

        {pages > 1 && (
          <nav className="mt-8 flex items-center justify-center gap-2 text-sm">
            {page > 1 && <Link href={qs({ page: String(page - 1) })} className="rounded-lg border border-neutral-300 bg-white px-4 py-2 font-semibold text-navy hover:bg-neutral-50">← Previous</Link>}
            <span className="px-3 text-neutral-500">Page {page} of {pages}</span>
            {page < pages && <Link href={qs({ page: String(page + 1) })} className="rounded-lg border border-neutral-300 bg-white px-4 py-2 font-semibold text-navy hover:bg-neutral-50">Next →</Link>}
          </nav>
        )}
      </Section>

      <CtaBand />
    </>
  );
}
