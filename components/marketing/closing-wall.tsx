"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * The closing section of the home page: a slowly drifting wall of real Start50 websites,
 * tilted in space, that leans toward the cursor and lights up where the cursor is. The
 * headline and the buttons sit in a calm, dark centre so they stay easy to read.
 *
 * Motion is slow on purpose. People who ask their device for less motion get a still wall.
 */
export function ClosingWall({
  thumbs,
  eyebrow = "1,200+ designs. One is yours.",
  title = <>Your business, <span className="text-gradient-brand">online tonight.</span></>,
  sub = "One sentence. A minute or two. $50, once.",
}: { thumbs: string[]; eyebrow?: string; title?: React.ReactNode; sub?: string }) {
  const ref = useRef<HTMLElement>(null);
  const frame = useRef(0);

  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty("--tx", `${(-nx * 44).toFixed(1)}px`);
      el.style.setProperty("--ty", `${(-ny * 28).toFixed(1)}px`);
      el.style.setProperty("--rx", `${(-ny * 4).toFixed(2)}deg`);
      el.style.setProperty("--rz", `${(nx * 2).toFixed(2)}deg`);
      el.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(0)}px`);
      el.style.setProperty("--my", `${(e.clientY - r.top).toFixed(0)}px`);
      el.style.setProperty("--glow", "1");
    });
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    for (const v of ["--tx", "--ty", "--rx", "--rz"]) el.style.setProperty(v, v.startsWith("--r") ? "0deg" : "0px");
    el.style.setProperty("--glow", "0");
  };

  const third = Math.ceil(thumbs.length / 3);
  const rows = [thumbs.slice(0, third), thumbs.slice(third, third * 2), thumbs.slice(third * 2)].filter((r) => r.length);

  return (
    <section
      ref={ref} onPointerMove={onMove} onPointerLeave={onLeave}
      className="relative isolate overflow-hidden bg-[#07061a] text-white"
      style={{ ["--tx" as string]: "0px", ["--ty" as string]: "0px", ["--rx" as string]: "0deg", ["--rz" as string]: "0deg", ["--mx" as string]: "50%", ["--my" as string]: "50%", ["--glow" as string]: "0" }}
    >
      {/* The wall */}
      <div className="absolute inset-0 -z-10 [perspective:1400px]" aria-hidden>
        <div
          className="absolute left-1/2 top-1/2 flex w-[2400px] flex-col gap-5 transition-transform duration-700 ease-out will-change-transform"
          style={{ transform: "translate(-50%, -50%) translate3d(var(--tx), var(--ty), 0) rotateX(calc(24deg + var(--rx))) rotateZ(calc(-9deg + var(--rz))) scale(1.12)" }}
        >
          {rows.map((row, n) => (
            <div key={n} className="s50wall-row flex w-max gap-5 hover:[animation-play-state:paused] motion-reduce:![animation:none]"
              style={{ animation: `s50wall ${70 + n * 14}s linear infinite`, animationDirection: n % 2 ? "reverse" : "normal" }}>
              {[...row, ...row].map((src, i) => (
                <div key={`${src}-${i}`} className="group relative aspect-[16/10] w-[340px] shrink-0 overflow-hidden rounded-2xl bg-white/5 opacity-60 ring-1 ring-white/10 transition-all duration-500 ease-out hover:z-10 hover:-translate-y-2 hover:scale-[1.06] hover:opacity-100 hover:shadow-[0_30px_80px_-20px_rgba(120,36,232,0.65)] hover:ring-white/40">
                  <img src={src} alt="" loading="lazy" className="size-full object-cover object-top" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Light that follows the cursor */}
      <div className="pointer-events-none absolute inset-0 -z-10 transition-opacity duration-500" aria-hidden
        style={{ opacity: "var(--glow)", background: "radial-gradient(520px circle at var(--mx) var(--my), rgba(255,255,255,0.10), transparent 62%)" }} />
      {/* A calm centre for the words, and soft edges */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden
        style={{ background: "radial-gradient(ellipse 58% 62% at 50% 50%, rgba(7,6,26,0.96) 0%, rgba(7,6,26,0.82) 45%, rgba(7,6,26,0) 78%), linear-gradient(to bottom, #07061a 0%, rgba(7,6,26,0) 22%, rgba(7,6,26,0) 78%, #07061a 100%)" }} />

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

      <style>{`@keyframes s50wall { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
    </section>
  );
}
