import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Reusable navy final-CTA band used at the foot of marketing pages. */
export function CtaBand({
  title = (
    <>
      Ready when you are. <span className="text-gradient-brand">$50. 30 minutes.</span>
    </>
  ),
  subtitle = "From Idea to Income, Faster. No account needed to start.",
  primaryHref = "/start",
  primaryLabel = "Start for $50",
  secondaryHref = "/pricing",
  secondaryLabel = "See pricing",
}: {
  title?: React.ReactNode;
  subtitle?: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div className="pointer-events-none absolute inset-0 bg-navy-radial opacity-80" aria-hidden />
      <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-40" aria-hidden />
      <div className="container relative py-16 md:py-20">
        <div className="flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
          <div>
            <h2 className="max-w-xl text-3xl text-white md:text-4xl">{title}</h2>
            <p className="mt-3 max-w-lg text-white/70">{subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href={primaryHref}>
                {primaryLabel} <ArrowRight className="size-5" />
              </Link>
            </Button>
            <Button asChild variant="outline-light" size="lg">
              <Link href={secondaryHref}>{secondaryLabel}</Link>
            </Button>
          </div>
        </div>
      </div>
      <div className="rule-brand" />
    </section>
  );
}
