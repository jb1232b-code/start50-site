import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TEMPLATES } from "@/lib/catalog/templates";
import { wallPicks } from "@/lib/content/wall";
import { DescribeSlider, type DescribeSlide } from "@/components/marketing/describe-slider";
import { WallStage } from "@/components/marketing/site-wall";
import { Reveal } from "@/components/marketing/motion";

const SLIDES: DescribeSlide[] = [
  { image: "/home/owner-baker.webp", headline: "Say what you do.", example: "A home bakery" },
  { image: "/home/owner-stylist.webp", headline: "Say where you are.", example: "in Tampines, Singapore" },
  { image: "/home/owner-florist.webp", headline: "Say what you sell.", example: "bouquets and wedding flowers" },
  { image: "/home/owner-tutor.webp", headline: "Say why they choose you.", example: "small groups, real results" },
];

/**
 * Homepage: the two ways to start, shown rather than explained. Real templates drift behind
 * it and lean toward the cursor; each one opens its template.
 */
export function TwoWays() {
  const count = Math.floor(TEMPLATES.length / 100) * 100;
  const wall = wallPicks(3);
  const strip = wallPicks(9, 1).slice(0, 8);
  return (
    <WallStage
      tone="light" items={wall} dim={0.55} tilt={{ x: 20, z: 7 }} scale={1.04} speed={84}
      className="bg-white py-20 md:py-28"
      mask="linear-gradient(to bottom, #fff 0%, rgba(255,255,255,0) 15%, rgba(255,255,255,0) 85%, #fff 100%), radial-gradient(ellipse 75% 65% at 50% 50%, rgba(255,255,255,0.55), rgba(255,255,255,0.12))"
    >
      <div className="container pointer-events-none grid items-center gap-12 lg:grid-cols-2">
        <div className="flex min-w-0 justify-center lg:justify-start">
          <Reveal className="pointer-events-auto w-full max-w-md"><DescribeSlider slides={SLIDES} /></Reveal>
        </div>

        <Reveal delay={120} className="pointer-events-auto min-w-0 rounded-[28px] bg-white/80 p-6 shadow-[0_40px_100px_-45px_rgba(13,11,36,0.45)] ring-1 ring-black/5 backdrop-blur-xl md:p-9">
          <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-violet">Two ways to start</p>
          <h2 className="mt-3 text-balance text-4xl leading-[1.05] text-navy md:text-6xl">One sentence.<br />Or one click.</h2>

          <div className="mt-8 space-y-4">
            <Link href="/build" className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-white p-5 transition duration-300 hover:-translate-y-0.5 hover:border-navy hover:shadow-xl">
              <div>
                <p className="text-lg font-semibold text-navy">Describe your business</p>
                <p className="mt-0.5 text-sm text-muted-foreground">We design, write and illustrate it. Stuck? We help you write it.</p>
              </div>
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-gold text-navy transition group-hover:translate-x-1"><ArrowRight className="size-5" /></span>
            </Link>

            <Link href="/templates" className="group block rounded-2xl border border-border bg-white p-5 transition duration-300 hover:-translate-y-0.5 hover:border-navy hover:shadow-xl">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-lg font-semibold text-navy">Pick a template</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{count.toLocaleString()}+ designs for 100+ kinds of business.</p>
                </div>
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-navy text-navy transition group-hover:translate-x-1 group-hover:bg-navy group-hover:text-white"><ArrowRight className="size-5" /></span>
              </div>
              {/* a strip of real templates passing by */}
              <div className="mt-4 overflow-hidden rounded-lg [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)]" aria-hidden>
                <div className="s50wall-row flex w-max gap-2 pr-2 group-hover:[animation-play-state:paused]" style={{ animationDuration: "46s" }}>
                  {[...strip, ...strip].map((s, n) => (
                    <img key={`${s.src}-${n}`} src={s.src} alt="" loading="lazy" className="aspect-[16/10] w-36 shrink-0 rounded-lg object-cover object-top ring-1 ring-black/5" />
                  ))}
                </div>
              </div>
            </Link>
          </div>
          <p className="mt-5 text-sm text-muted-foreground">Either way, change colours, words and pages by chat afterwards.</p>
        </Reveal>
      </div>
    </WallStage>
  );
}
