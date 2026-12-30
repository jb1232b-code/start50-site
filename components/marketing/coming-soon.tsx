import Link from "next/link";
import { ArrowRight, Hammer } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Shown for anything that is listed on the site but cannot be bought yet. */
export function ComingSoon({
  title,
  eyebrow = "Coming soon",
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
          {note ?? "This is not on sale yet. In the meantime, you can build your $50 website now."}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/build">Build my $50 website <ArrowRight className="size-5" /></Link>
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
