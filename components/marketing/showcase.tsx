import { ArrowUpRight, Quote } from "lucide-react";
import { SHOWCASE } from "@/lib/content/showcase";
import { Tilt } from "@/components/marketing/tilt";

/** Homepage: real websites built by the Start50 team. Quotes appear only once approved by the person quoted. */
export function Showcase() {
  return (
    <div>
      <p className="text-center text-[12px] font-bold uppercase tracking-wider text-violet">Our work</p>
      <h2 className="mx-auto mt-2 max-w-2xl text-balance text-center text-3xl text-navy md:text-4xl">Websites built by the Start50 team</h2>
      <p className="mx-auto mt-3 max-w-xl text-center text-sm text-muted-foreground">Live businesses, on custom sites we designed and built.</p>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {SHOWCASE.map((s) => (
          <Tilt key={s.name} max={3} className="rounded-2xl">
          <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-shadow duration-300 hover:shadow-2xl hover:shadow-navy/10">
            <a href={s.url} target="_blank" rel="noopener" className="group block overflow-hidden border-b border-border bg-neutral-100" aria-label={`Open ${s.name} website`}>
              <img src={s.image} alt={`Home page of the ${s.name} website`} loading="lazy" width={1200} height={750} className="aspect-[16/10] w-full object-cover object-top transition duration-500 group-hover:scale-[1.02]" />
            </a>
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl text-navy">{s.name}</h3>
                  <p className="text-xs font-semibold uppercase tracking-wide text-violet">{s.kind}</p>
                </div>
                <a href={s.url} target="_blank" rel="noopener" className="inline-flex shrink-0 items-center gap-1 rounded-full border border-navy px-3.5 py-1.5 text-xs font-semibold text-navy hover:bg-navy hover:text-white">
                  {s.url.replace(/^https?:\/\//, "")} <ArrowUpRight className="size-3.5" />
                </a>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{s.blurb}</p>
              {s.quote?.approved && (
                <figure className="mt-5 rounded-xl bg-softwhite p-4">
                  <Quote className="size-4 text-violet" aria-hidden />
                  <blockquote className="mt-1.5 text-sm text-navy">{s.quote.text}</blockquote>
                  <figcaption className="mt-2 text-xs font-semibold text-neutral-600">{s.quote.author}, {s.quote.role}</figcaption>
                </figure>
              )}
            </div>
          </article>
          </Tilt>
        ))}
      </div>
    </div>
  );
}
