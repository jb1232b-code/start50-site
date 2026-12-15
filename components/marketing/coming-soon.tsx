import Link from "next/link";
import { ArrowRight, Hammer } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Temporary placeholder used during staged delivery. Each page listed here
 * is built out in a later stage of the Phase 1 plan.
 */
export function ComingSoon({
  title,
  eyebrow = "Coming in a later stage",
  note,
}: {
  title: string;
  eyebrow?: string;
  note?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div className="pointer-events-none absolute inset-0 bg-navy-radial opacity-80" aria-hidden />
      <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-40" aria-hidden />
      <div className="container relative flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12.5px] font-semibold text-white/80">
          <Hammer className="size-3.5 text-gold" /> {eyebrow}
        </span>
        <h1 className="mt-5 max-w-3xl text-4xl text-white md:text-6xl">{title}</h1>
        <p className="mt-4 max-w-xl text-white/70">
          {note ?? "We're building this page as part of the Start50 platform rollout. In the meantime, you can start your $50 website now."}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/start">Start for $50 <ArrowRight className="size-5" /></Link>
          </Button>
          <Button asChild variant="outline-light" size="lg">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
      <div className="rule-brand" />
    </section>
  );
}
