import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TEMPLATES, templateThumb } from "@/lib/catalog/templates";
import { DescribeSlider, type DescribeSlide } from "@/components/marketing/describe-slider";

const SLIDES: DescribeSlide[] = [
  { image: "/home/owner-baker.webp", headline: "Say what you do.", example: "A home bakery" },
  { image: "/home/owner-stylist.webp", headline: "Say where you are.", example: "in Tampines, Singapore" },
  { image: "/home/owner-florist.webp", headline: "Say what you sell.", example: "bouquets and wedding flowers" },
  { image: "/home/owner-tutor.webp", headline: "Say why they choose you.", example: "small groups, real results" },
];

/** A few real template previews for the "pick a design" card. */
function previews(): string[] {
  const wanted = ["restaurant", "photographer", "yoga-studio", "cafe", "personal-trainer", "florist"];
  return wanted.flatMap((industry, n) => {
    const all = TEMPLATES.filter((t) => t.industry === industry);
    const pick = all[(n * 3) % Math.max(all.length, 1)];
    return pick ? [templateThumb(pick.id)] : [];
  });
}

/** Homepage: the two ways to start, shown rather than explained. */
export function TwoWays() {
  const count = Math.floor(TEMPLATES.length / 100) * 100;
  const thumbs = previews();
  return (
    <div className="grid items-center gap-12 lg:grid-cols-2">
      <div className="flex justify-center lg:justify-start">
        <DescribeSlider slides={SLIDES} />
      </div>
      <div>
        <p className="text-[12px] font-bold uppercase tracking-wider text-violet">Two ways to start</p>
        <h2 className="mt-2 text-balance text-4xl leading-[1.08] text-navy md:text-5xl">One sentence.<br />Or one click.</h2>

        <div className="mt-8 space-y-4">
          <Link href="/build" className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-white p-5 transition hover:border-navy hover:shadow-lg">
            <div>
              <p className="text-lg font-semibold text-navy">Describe your business</p>
              <p className="mt-0.5 text-sm text-muted-foreground">We design, write and illustrate it. Stuck? We help you write it.</p>
            </div>
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-gold text-navy transition group-hover:translate-x-1"><ArrowRight className="size-5" /></span>
          </Link>

          <Link href="/templates" className="group block rounded-2xl border border-border bg-white p-5 transition hover:border-navy hover:shadow-lg">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-lg font-semibold text-navy">Pick a template</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{count.toLocaleString()}+ designs for 100+ kinds of business.</p>
              </div>
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-navy text-navy transition group-hover:translate-x-1 group-hover:bg-navy group-hover:text-white"><ArrowRight className="size-5" /></span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {thumbs.slice(0, 6).map((src) => (
                <img key={src} src={src} alt="" loading="lazy" className="aspect-[16/10] w-full rounded-lg object-cover object-top ring-1 ring-black/5" />
              ))}
            </div>
          </Link>
        </div>
        <p className="mt-5 text-sm text-muted-foreground">Either way, change colours, words and pages by chat afterwards.</p>
      </div>
    </div>
  );
}
