import Link from "next/link";
import { MessageSquareText, LayoutTemplate, ArrowRight } from "lucide-react";
import { TEMPLATES } from "@/lib/catalog/templates";

/** Homepage: the two ways to start, so nobody misses that templates exist or that chat can change anything. */
export function TwoWays() {
  const count = Math.floor(TEMPLATES.length / 100) * 100;
  return (
    <div>
      <p className="text-center text-[12px] font-bold uppercase tracking-wider text-violet">Two ways to start</p>
      <h2 className="mx-auto mt-2 max-w-2xl text-balance text-center text-3xl text-navy md:text-4xl">Describe it, or pick a design. Either way, you can change anything.</h2>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <div className="flex flex-col rounded-2xl border border-border bg-white p-7">
          <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-gradient-soft text-white"><MessageSquareText className="size-5" /></span>
          <h3 className="mt-4 text-xl text-navy">Describe your business</h3>
          <p className="mt-2 flex-1 text-sm text-muted-foreground">
            Write a sentence or two and we design, write and illustrate the whole site for you. Not sure what to write?
            Tap an example or answer four short questions and we write the description with you.
          </p>
          <Link href="/build" className="mt-5 inline-flex w-max items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-navy hover:brightness-105">
            Describe my business <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="flex flex-col rounded-2xl border border-border bg-white p-7">
          <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-gradient-soft text-white"><LayoutTemplate className="size-5" /></span>
          <h3 className="mt-4 text-xl text-navy">Choose a template</h3>
          <p className="mt-2 flex-1 text-sm text-muted-foreground">
            Browse {count.toLocaleString()}+ finished designs for more than 100 kinds of business. Pick one, tell us about your business, and it is filled in with your own words and photos.
            Don&apos;t see the right one? Just describe what you want instead.
          </p>
          <Link href="/templates" className="mt-5 inline-flex w-max items-center gap-2 rounded-full border border-navy px-5 py-2.5 text-sm font-semibold text-navy hover:bg-navy hover:text-white">
            Browse templates <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
      <p className="mx-auto mt-5 max-w-2xl text-center text-sm text-muted-foreground">
        After your site is built, change the colours with one click, or type what you want different (&ldquo;make it more minimal&rdquo;, &ldquo;add a menu page&rdquo;) and it is done.
      </p>
    </div>
  );
}
