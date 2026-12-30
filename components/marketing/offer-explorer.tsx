"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, ChevronRight, FileText, Mail, MessageSquareText, ShieldCheck, type LucideIcon } from "lucide-react";
import { Layer, ParallaxStage } from "@/components/marketing/motion";
import { Tilt } from "@/components/marketing/tilt";

/* The right-hand side of the $50 section on the home page.

   The four tiles are buttons. Pointing at one, tabbing to it or tapping it opens that part of
   the offer inside the price card, with a link to go further. Left alone, the card walks
   through the four by itself so the section never sits still for the sake of it: every
   movement shows something. The two websites behind the card are links to real templates. */

export type OfferSite = { src: string; href: string; label: string };

type Tile = {
  key: string; icon: LucideIcon; label: string; sub: string;
  /** Where it floats from tablet width up. On a phone the tiles sit in a grid under the card. */
  pos: string; depth: number; dur: string; delay: string; r: string;
  note: string; href: string; cta: string;
};

const TILES: Tile[] = [
  { key: "pages", icon: FileText, label: "Up to 5 pages", sub: "Written for you", pos: "sm:-left-4 sm:top-1 md:-left-8", depth: 26, dur: "7s", delay: "0s", r: "-4deg",
    note: "Every page written and illustrated for your business.", href: "/templates", cta: "Browse templates" },
  { key: "hosting", icon: ShieldCheck, label: "Hosting, year one", sub: "Included", pos: "sm:-right-2 sm:top-0 md:-right-6", depth: 34, dur: "8.5s", delay: "-2s", r: "3deg",
    note: "Nothing more to pay in your first year.", href: "/pricing", cta: "See pricing" },
  { key: "form", icon: Mail, label: "Contact form", sub: "Messages in your dashboard", pos: "sm:-left-8 sm:bottom-1 md:-left-12", depth: 38, dur: "9s", delay: "-4s", r: "3deg",
    note: "Enquiries from your website land in your dashboard.", href: "/how-it-works", cta: "How it works" },
  { key: "chat", icon: MessageSquareText, label: "Edit by chat", sub: "10 free edits a day", pos: "sm:-right-6 sm:bottom-6 md:-right-10", depth: 22, dur: "7.5s", delay: "-1s", r: "-3deg",
    note: "Change words, colours and photos by typing.", href: "/build", cta: "Try it on your idea" },
];

const STEP_MS = 3800;

/** A small picture of each part of the offer, drawn rather than described. */
function Visual({ tile }: { tile: string }) {
  if (tile === "pages") {
    return (
      <div className="flex items-end justify-center gap-1.5">
        {[0, 1, 2, 3, 4].map((n) => (
          <div key={n} className="s50-pop w-9 rounded-md bg-white/10 p-1.5 ring-1 ring-white/15" style={{ animationDelay: `${n * 70}ms`, height: n === 0 ? 50 : 44 }}>
            <div className={`h-1 w-4 rounded-full ${n === 0 ? "bg-gold" : "bg-white/40"}`} />
            <div className="mt-1.5 h-3 rounded-sm bg-white/15" />
            <div className="mt-1 h-0.5 rounded-full bg-white/20" />
            <div className="mt-0.5 h-0.5 w-3/4 rounded-full bg-white/20" />
          </div>
        ))}
      </div>
    );
  }
  if (tile === "hosting") {
    return (
      <div className="space-y-1.5 text-left text-[12px]">
        <div className="s50-pop flex items-center justify-between rounded-lg bg-white/10 px-3 py-2 ring-1 ring-white/15">
          <span className="text-white/60">Year one</span>
          <span className="inline-flex items-center gap-1 font-semibold text-gold"><Check className="size-3.5" /> Included</span>
        </div>
        <div className="s50-pop flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 ring-1 ring-white/10" style={{ animationDelay: "90ms" }}>
          <span className="text-white/60">After that</span>
          <span className="font-semibold text-white">US$39 a year</span>
        </div>
      </div>
    );
  }
  if (tile === "form") {
    return (
      <div className="s50-pop flex items-center gap-3 rounded-xl bg-white/10 px-3 py-2.5 text-left ring-1 ring-white/15">
        <span className="relative inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-gold">
          <Mail className="size-4" />
          <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-[#E50091] ring-2 ring-[#0d0b24]" />
        </span>
        <span>
          <span className="block text-[12px] font-semibold text-white">New message</span>
          <span className="block text-[11px] text-white/55">From your website</span>
        </span>
      </div>
    );
  }
  return (
    <div className="space-y-1.5 text-[12px]">
      <div className="s50-pop ml-auto w-fit rounded-2xl rounded-br-md bg-white/15 px-3 py-1.5 text-white">Make the headline shorter</div>
      <div className="s50-pop mr-auto inline-flex w-fit items-center gap-1 rounded-2xl rounded-bl-md bg-gold/90 px-3 py-1.5 font-semibold text-navy" style={{ animationDelay: "260ms" }}>
        <Check className="size-3.5" /> Updated
      </div>
    </div>
  );
}

export function OfferExplorer({ sites }: { sites: OfferSite[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [pinned, setPinned] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [still, setStill] = useState(true); // people who ask for less motion: no auto-play
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const auto = onScreen && !still && !pinned && !hovering;
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => setActive((a) => (a === null ? 0 : a + 1 >= TILES.length ? null : a + 1)), active === null ? STEP_MS * 0.7 : STEP_MS);
    return () => clearTimeout(t);
  }, [auto, active]);

  const open = (n: number) => { setActive(n); };
  const press = (n: number) => {
    if (pinned && active === n) { setPinned(false); setActive(null); return; }
    setPinned(true); setActive(n);
  };

  const tile = active === null ? null : TILES[active];

  return (
    <div ref={stage} onPointerEnter={(e) => { if (e.pointerType !== "touch") setHovering(true); }} onPointerLeave={() => { setHovering(false); if (!pinned) setActive(null); }}>
      <ParallaxStage className="relative mx-auto w-full max-w-lg sm:flex sm:h-[540px] sm:items-center sm:justify-center">
        {/* turning light behind everything, and a softer light that follows the cursor */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
          <div className="size-[420px] rounded-full opacity-60 blur-3xl" style={{ background: "conic-gradient(from 0deg, #FF7900, #E50091, #7824E8, #00DFF5, #FFC400, #FF7900)", animation: "s50spin 22s linear infinite" }} />
        </div>
        <div className="pointer-events-none absolute hidden size-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/10 blur-3xl transition-[left,top] duration-500 ease-out sm:block" aria-hidden
          style={{ left: "calc(50% + var(--px) * 46%)", top: "calc(50% + var(--py) * 46%)" }} />

        {/* two real templates behind the card: each opens its template */}
        {sites.slice(0, 2).map((s, n) => (
          <Layer key={s.href} depth={n ? -18 : -26} className={`absolute hidden sm:block ${n ? "right-0 top-24" : "left-0 bottom-28"}`}>
            <Link href={s.href} aria-label={`Open the ${s.label} template`}
              className="s50-float group/site relative block w-44 overflow-hidden rounded-xl opacity-75 shadow-2xl ring-1 ring-white/15 transition-[opacity,box-shadow] duration-300 hover:opacity-100 hover:ring-2 hover:ring-gold/80 hover:[animation-play-state:paused] focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              style={{ ["--r" as string]: n ? "9deg" : "-10deg", ["--dur" as string]: n ? "10s" : "11s", ["--delay" as string]: n ? "-3s" : "-6s" }}>
              <img src={s.src} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 group-hover/site:scale-105" />
              <span className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between gap-2 bg-[#0d0b24]/90 px-2.5 py-1.5 text-[11px] font-semibold text-white transition-transform duration-300 group-hover/site:translate-y-0 group-focus-visible/site:translate-y-0">
                {s.label} template <ArrowRight className="size-3 text-gold" />
              </span>
            </Link>
          </Layer>
        ))}

        {/* the price card: the price stays, the lower half shows whichever tile is open */}
        <Layer depth={10} className="relative z-10 mx-auto w-fit">
          <Tilt max={5} className="rounded-[26px]">
            <div className="s50-aurora rounded-[26px] shadow-[0_40px_120px_-30px_rgba(120,36,232,0.8)]">
              <div className="w-[292px] rounded-[24.5px] bg-[#0d0b24] px-7 pb-6 pt-7 text-center">
                <p className="text-sm font-semibold text-white/60">Start50 Launch</p>
                <p className="mt-2 font-display text-7xl font-extrabold leading-none text-white">$50</p>
                <p className="mt-2 text-sm text-white/60">one-time</p>
                <div className="relative my-5 h-px bg-white/10">
                  {tile && <span className="absolute inset-y-0 left-1/2 w-16 -translate-x-1/2 bg-gold" />}
                </div>
                <div className="flex h-[152px] flex-col justify-between">
                  {tile ? (
                    <div key={tile.key} className="s50-panel flex h-full flex-col justify-between">
                      <div className="flex min-h-[58px] flex-col justify-center"><Visual tile={tile.key} /></div>
                      <p className="text-[12px] leading-snug text-white/60">{tile.note}</p>
                      <Link href={tile.href} className="group/cta mx-auto inline-flex items-center gap-1 rounded-full bg-white/10 px-4 py-1.5 text-[13px] font-semibold text-gold ring-1 ring-white/15 transition-colors hover:bg-gold hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">
                        {tile.cta} <ArrowRight className="size-3.5 transition-transform group-hover/cta:translate-x-0.5" />
                      </Link>
                    </div>
                  ) : (
                    <div key="price" className="s50-panel flex h-full flex-col items-center justify-center gap-3">
                      <p className="text-base font-semibold text-gold">See it before you pay</p>
                      <p className="max-w-[200px] text-[12px] leading-snug text-white/55">Pick a tile to see what is inside.</p>
                      <Link href="/build" className="group/cta inline-flex items-center gap-1 rounded-full bg-gold px-4 py-1.5 text-[13px] font-semibold text-navy transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                        Preview yours <ArrowRight className="size-3.5 transition-transform group-hover/cta:translate-x-0.5" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Tilt>
        </Layer>

        {/* what is in it: four buttons around the card */}
        <div className="relative z-20 mt-6 grid grid-cols-2 gap-2.5 sm:contents">
          {TILES.map((c, n) => {
            const on = active === n;
            return (
              <Layer key={c.key} depth={c.depth} className={`z-20 sm:absolute ${c.pos}`}>
                <button type="button" aria-pressed={on} aria-label={`${c.label}: ${c.sub}`}
                  onPointerEnter={(e) => { if (e.pointerType !== "touch") open(n); }}
                  onFocus={() => open(n)}
                  onClick={() => press(n)}
                  className="s50-float group/tile block w-full cursor-pointer rounded-2xl text-left hover:[animation-play-state:paused] focus-visible:outline-none max-sm:[animation:none]"
                  style={{ ["--r" as string]: c.r, ["--dur" as string]: c.dur, ["--delay" as string]: c.delay }}>
                  <span className={`relative flex items-center gap-2.5 overflow-hidden rounded-2xl px-3 py-2.5 shadow-xl ring-1 backdrop-blur-md transition-all duration-300 group-focus-visible/tile:ring-2 group-focus-visible/tile:ring-gold sm:gap-3 sm:px-4 sm:py-3 ${on ? "scale-[1.06] bg-white/[0.18] shadow-[0_18px_50px_-12px_rgba(255,196,0,0.55)] ring-gold/80" : "bg-white/10 ring-white/15 group-hover/tile:bg-white/[0.16]"}`}>
                    <span className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-300 ${on ? "bg-gold text-navy" : "bg-white/10 text-gold"}`}><c.icon className="size-[18px]" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-semibold leading-tight text-white sm:text-sm">{c.label}</span>
                      <span className="block text-[11px] leading-tight text-white/55">{c.sub}</span>
                    </span>
                    <ChevronRight className={`hidden size-4 shrink-0 transition-all duration-300 sm:block ${on ? "translate-x-0.5 text-gold" : "text-white/35"}`} aria-hidden />
                    {/* how long this tile stays open while the card is walking through them by itself */}
                    {on && (
                      <span className="absolute inset-x-0 bottom-0 h-0.5 bg-white/10" aria-hidden>
                        <span key={auto ? "run" : "hold"} className={`block h-full bg-gold ${auto ? "s50-progress" : "w-full"}`} style={{ animationDuration: `${STEP_MS}ms` }} />
                      </span>
                    )}
                  </span>
                </button>
              </Layer>
            );
          })}
        </div>
      </ParallaxStage>
    </div>
  );
}
