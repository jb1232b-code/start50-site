import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

/**
 * Cards that stack in front of each other while the page scrolls: each card stops just below
 * the one before it, leaving that one's number and title showing. It is plain CSS
 * (position: sticky), so it works without JavaScript and never jumps. The section that holds
 * it must not clip its overflow, or the cards stop sticking.
 */
export type StackCard = {
  n: string;
  title: string;
  line: string;
  href: string;
  cta: string;
  /** Small label at the right of the title row, such as "Step 1 of 5" or "Coming soon". */
  tag?: string;
  /** "live" and "request" are things a customer can have today; "soon" is not built yet. */
  tagTone?: "live" | "request" | "soon" | "plain";
  points?: string[];
  visual: React.ReactNode;
  dark?: boolean;
  id?: string;
};

export function StackCards({ cards, compact = false, className = "" }: { cards: StackCard[]; compact?: boolean; className?: string }) {
  return (
    <div className={`mx-auto max-w-5xl pb-8 ${compact ? "[--strip:54px]" : "[--strip:58px] md:[--strip:74px]"} ${className}`}>
      {cards.map((c, n) => {
        const dark = !!c.dark;
        const tag =
          c.tagTone === "live" ? (dark ? "bg-gold text-navy" : "bg-violet text-white")
          : c.tagTone === "request" ? (dark ? "bg-white/15 text-white" : "bg-violet/10 text-violet")
          : c.tagTone === "soon" ? (dark ? "bg-white/10 text-white/60" : "bg-neutral-100 text-muted-foreground")
          : dark ? "text-white/40" : "text-muted-foreground/60";
        return (
          <div key={c.n} id={c.id} className={`mb-6 scroll-mt-24 ${compact ? "md:sticky" : "sticky"}`} style={{ top: `calc(5rem + ${n} * var(--strip))` }}>
            <article className={`overflow-hidden rounded-[26px] shadow-[0_-14px_44px_-26px_rgba(13,11,36,0.45)] ring-1 ${dark ? "bg-[#0d0b24] text-white ring-white/10" : "bg-white ring-black/[0.06]"}`}>
              <header className={`flex h-[var(--strip)] items-center gap-4 border-b px-5 md:gap-6 md:px-9 ${dark ? "border-white/10" : "border-black/[0.06]"}`}>
                <span className={`font-display text-sm font-extrabold tracking-wider ${dark ? "text-gold" : "text-violet"}`}>{c.n}</span>
                <h3 className={`truncate leading-none ${compact ? "text-[20px] md:text-[26px]" : "text-[22px] md:text-[34px]"} ${dark ? "text-white" : "text-navy"}`}>{c.title}</h3>
                {c.tag && (
                  <span className={`ml-auto inline-flex shrink-0 items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider ${c.tagTone && c.tagTone !== "plain" ? "rounded-full px-2.5 py-1" : "hidden sm:inline-flex"} ${tag}`}>
                    {c.tagTone === "live" && <span className="size-1.5 animate-pulse rounded-full bg-current" />}
                    {c.tag}
                  </span>
                )}
              </header>
              <div className={`grid md:grid-cols-[0.9fr_1.1fr] ${compact ? "md:h-[300px]" : "md:h-[280px]"}`}>
                <div className="flex flex-col justify-center px-5 py-6 md:px-9">
                  <p className={`max-w-sm leading-relaxed ${compact ? "text-[16px] md:text-[17px]" : "text-[17px] md:text-xl"} ${dark ? "text-white/75" : "text-muted-foreground"}`}>{c.line}</p>
                  {c.points && (
                    <ul className="mt-4 space-y-1.5">
                      {c.points.map((p) => (
                        <li key={p} className={`flex items-start gap-2 text-[14px] ${dark ? "text-white/85" : "text-navy"}`}>
                          <Check className={`mt-0.5 size-4 shrink-0 ${dark ? "text-gold" : "text-violet"}`} /> {p}
                        </li>
                      ))}
                    </ul>
                  )}
                  <Link href={c.href} className={`group mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-semibold ${dark ? "text-gold" : "text-violet"}`}>
                    {c.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
                <div className={`flex items-center justify-center px-5 pb-7 md:p-8 ${dark ? "md:bg-white/[0.03]" : "md:bg-[radial-gradient(90%_90%_at_70%_30%,#efe8ff_0%,#f8f6fc_70%)]"}`}>
                  {c.visual}
                </div>
              </div>
            </article>
          </div>
        );
      })}
    </div>
  );
}
