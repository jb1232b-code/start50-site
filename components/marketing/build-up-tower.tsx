"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, Flag } from "lucide-react";
import { Layer, ParallaxStage } from "@/components/marketing/motion";
import { STAGES } from "@/lib/content/business-journey";

/* The hero of the Business Setup page: a business built floor by floor.

   The $50 website is the ground floor, in gold. Left alone, the tower builds itself upward
   one floor at a time, then starts again. Pointing at a floor, tabbing to it or tapping it
   builds up to that floor and opens it, with a link down to that step on the page. Upper
   floors sway a little more with the cursor than lower ones, the way a tower would. */

const STEP_MS = 2800;

const PILL: Record<string, string> = {
  live: "bg-navy/90 text-gold",
  request: "bg-gold/20 text-gold",
  mixed: "bg-gold/20 text-gold",
  soon: "bg-white/10 text-white/60",
};

export function BuildUpTower() {
  const [level, setLevel] = useState(0);
  const [pin, setPin] = useState<number | null>(null);
  const [hovering, setHovering] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [still, setStill] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const top = STAGES.length - 1;

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const auto = onScreen && !still && pin === null && !hovering;
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => setLevel((l) => (l >= top ? 0 : l + 1)), level === top ? STEP_MS * 1.8 : STEP_MS);
    return () => clearTimeout(t);
  }, [auto, level, top]);

  const press = (n: number) => {
    if (pin === n) { setPin(null); return; }
    setPin(n); setLevel(n);
  };

  return (
    <div ref={ref}
      onPointerEnter={(e) => { if (e.pointerType !== "touch") setHovering(true); }}
      onPointerLeave={() => { setHovering(false); if (pin !== null) setLevel(pin); }}>
      <ParallaxStage className="relative mx-auto w-full max-w-[520px]">
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
          <div className="size-[440px] rounded-full opacity-50 blur-3xl" style={{ background: "conic-gradient(from 0deg, #FF7900, #E50091, #7824E8, #00DFF5, #FFC400, #FF7900)", animation: "s50spin 24s linear infinite" }} />
        </div>

        <div className="relative flex flex-col items-center gap-2">
          {/* the top of the tower: lights up when every floor is built */}
          <Layer depth={4 + STAGES.length * 4}>
            <p className={`mb-1 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] transition-all duration-500 ${level === top ? "bg-gold text-navy shadow-[0_10px_40px_-8px_rgba(255,196,0,0.8)]" : "border border-dashed border-white/25 text-white/45"}`}>
              <Flag className="size-3.5" /> A running business
            </p>
          </Layer>

          {[...STAGES].reverse().map((s) => {
            const n = STAGES.indexOf(s);
            const built = n <= level;
            const open = n === level;
            const base = n === 0;
            return (
              <Layer key={s.key} depth={4 + n * 4} className="w-full">
                <div className="s50-float mx-auto" style={{ width: `${100 - n * 4.5}%`, ["--lift" as string]: "-5px", ["--sway" as string]: "0deg", ["--dur" as string]: `${6.5 + (n % 3)}s`, ["--delay" as string]: `${-n * 0.9}s` }}>
                  <div className={`overflow-hidden rounded-2xl backdrop-blur-md transition-all duration-500 ${
                    base ? "bg-gold text-navy shadow-[0_24px_70px_-18px_rgba(255,196,0,0.75)]"
                    : built ? `bg-white/[0.13] text-white ring-1 ${open ? "shadow-[0_20px_60px_-18px_rgba(165,107,255,0.9)] ring-gold/70" : "ring-white/20"}`
                    : "border border-dashed border-white/20 text-white/45"}`}>
                    <button type="button" aria-expanded={open} aria-pressed={pin === n}
                      onPointerEnter={(e) => { if (e.pointerType !== "touch") setLevel(n); }}
                      onFocus={() => setLevel(n)}
                      onClick={() => press(n)}
                      className="flex w-full cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white sm:px-4 sm:py-3">
                      <span className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-500 ${base ? "bg-navy text-gold" : built ? "bg-white/15 text-gold" : "bg-white/5 text-white/40"}`}><s.icon className="size-[18px]" /></span>
                      <span className="min-w-0 flex-1">
                        <span className={`block text-[10.5px] font-bold uppercase tracking-wider ${base ? "text-navy/60" : built ? "text-white/50" : "text-white/30"}`}>Step {n + 1}</span>
                        <span className="block truncate text-[14.5px] font-semibold leading-tight sm:text-base">{s.short}</span>
                      </span>
                      {base
                        ? <span className="font-display text-3xl font-extrabold leading-none">$50</span>
                        : <span className={`hidden shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider sm:block ${built ? PILL[s.status] : "text-white/30"}`}>{s.statusLabel}</span>}
                    </button>
                    {/* the open floor: what it is, and a way down to its step on the page */}
                    <div className={`grid transition-[grid-template-rows] duration-500 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <div className="overflow-hidden">
                        <div className={`px-4 pb-3.5 text-[13px] leading-snug ${base ? "text-navy/80" : "text-white/70"}`}>
                          <p>{s.line}</p>
                          <a href={`#${s.key}`} tabIndex={open ? 0 : -1} className={`mt-2 inline-flex items-center gap-1 text-[12.5px] font-bold ${base ? "text-navy underline-offset-2 hover:underline" : "text-gold hover:underline"}`}>
                            See this step <ArrowDown className="size-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Layer>
            );
          })}
          <p className="mt-2 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">Start here. Build up when you are ready.</p>
        </div>
      </ParallaxStage>
    </div>
  );
}
