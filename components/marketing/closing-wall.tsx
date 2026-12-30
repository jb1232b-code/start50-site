import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WallStage, type WallItem } from "@/components/marketing/site-wall";

/**
 * The closing section of a page: the drifting wall of real Start50 websites (see
 * site-wall.tsx) with the headline and the buttons in a calm, dark centre.
 */
export function ClosingWall({
  thumbs,
  eyebrow = "1,200+ designs. One is yours.",
  title = <>Your business, <span className="text-gradient-brand">online tonight.</span></>,
  sub = "One sentence. Five minutes. $50, once.",
}: { thumbs: (string | WallItem)[]; eyebrow?: string; title?: React.ReactNode; sub?: string }) {
  const items = thumbs.map((t) => (typeof t === "string" ? { src: t } : t));
  return (
    <WallStage items={items} className="bg-[#07061a] text-white">
      <div className="container pointer-events-none relative flex min-h-[640px] flex-col items-center justify-center py-24 text-center md:min-h-[720px]">
        <p className="text-[12px] font-bold uppercase tracking-[0.22em] text-white/55">{eyebrow}</p>
        <h2 className="mt-5 max-w-3xl text-balance text-5xl leading-[1.02] text-white md:text-7xl">{title}</h2>
        <p className="mt-5 max-w-md text-lg text-white/65">{sub}</p>
        <div className="pointer-events-auto mt-9 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/build">Start for $50 <ArrowRight className="size-5" /></Link>
          </Button>
          <Button asChild variant="outline-light" size="lg">
            <Link href="/templates">Browse templates</Link>
          </Button>
        </div>
      </div>
      <div className="rule-brand" />
    </WallStage>
  );
}
