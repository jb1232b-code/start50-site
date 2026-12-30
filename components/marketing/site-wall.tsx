"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

/**
 * A section with a slowly drifting wall of real Start50 websites behind it. The wall is
 * tilted in space, leans toward the cursor and lights up where the cursor is. Each website
 * can be a link to its template, so the movement always leads somewhere.
 *
 * The wall rests when it is off screen, and stands still for people who ask their device for
 * less motion.
 */
export type WallItem = { src: string; href?: string; label?: string };

type Props = {
  items: WallItem[];
  tone?: "dark" | "light";
  /** Classes for the section itself (background colour, spacing). */
  className?: string;
  /** The calm layer painted over the wall so the words stay easy to read. */
  mask?: string;
  /** How far the wall leans back (x) and turns (z), in degrees. */
  tilt?: { x: number; z: number };
  scale?: number;
  /** How visible a website is before the cursor reaches it, from 0 to 1. */
  dim?: number;
  /** Seconds for the first row to travel its own length. */
  speed?: number;
  /** Where the wall sits inside the section, as CSS left / top. */
  at?: { left: string; top: string };
  children: React.ReactNode;
};

const MASK = {
  dark: "radial-gradient(ellipse 58% 62% at 50% 50%, rgba(7,6,26,0.96) 0%, rgba(7,6,26,0.82) 45%, rgba(7,6,26,0) 78%), linear-gradient(to bottom, #07061a 0%, rgba(7,6,26,0) 22%, rgba(7,6,26,0) 78%, #07061a 100%)",
  light: "linear-gradient(to bottom, #fff 0%, rgba(255,255,255,0) 20%, rgba(255,255,255,0) 80%, #fff 100%)",
};

export function WallStage({
  items, tone = "dark", className = "", mask, tilt = { x: 24, z: -9 }, scale = 1.12, dim = 0.6, speed = 70,
  at = { left: "50%", top: "50%" }, children,
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const frame = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { el.dataset.rest = e.isIntersecting ? "0" : "1"; }, { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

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

  const third = Math.ceil(items.length / 3);
  const rows = [items.slice(0, third), items.slice(third, third * 2), items.slice(third * 2)].filter((r) => r.length);
  const dark = tone === "dark";
  const tile = `group relative block aspect-[16/10] w-[340px] shrink-0 overflow-hidden rounded-2xl opacity-[var(--dim)] ring-1 transition-all duration-500 ease-out hover:z-10 hover:-translate-y-2 hover:scale-[1.06] hover:opacity-100 ${
    dark
      ? "bg-white/5 ring-white/10 hover:shadow-[0_30px_80px_-20px_rgba(120,36,232,0.65)] hover:ring-white/40"
      : "bg-white shadow-[0_10px_30px_-18px_rgba(13,11,36,0.35)] ring-black/10 hover:shadow-[0_30px_70px_-22px_rgba(120,36,232,0.55)] hover:ring-violet/50"
  }`;

  return (
    <section
      ref={ref} onPointerMove={onMove} onPointerLeave={onLeave}
      className={`s50wall relative isolate overflow-hidden ${className}`}
      style={{ ["--tx" as string]: "0px", ["--ty" as string]: "0px", ["--rx" as string]: "0deg", ["--rz" as string]: "0deg", ["--mx" as string]: "50%", ["--my" as string]: "50%", ["--glow" as string]: "0", ["--dim" as string]: String(dim) }}
    >
      {/* The wall */}
      <div className="absolute inset-0 -z-10 [perspective:1400px]" aria-hidden>
        <div
          className="absolute flex w-[2400px] flex-col gap-5 transition-transform duration-700 ease-out will-change-transform"
          style={{ left: at.left, top: at.top, transform: `translate(-50%, -50%) translate3d(var(--tx), var(--ty), 0) rotateX(calc(${tilt.x}deg + var(--rx))) rotateZ(calc(${tilt.z}deg + var(--rz))) scale(${scale})` }}
        >
          {rows.map((row, n) => (
            <div key={n} className="s50wall-row flex w-max gap-5 pr-5 hover:[animation-play-state:paused]"
              style={{ animationDuration: `${speed + n * 14}s`, animationDirection: n % 2 ? "reverse" : "normal" }}>
              {[...row, ...row].map((it, i) => {
                const img = <img src={it.src} alt="" loading="lazy" className="size-full object-cover object-top" />;
                return it.href ? (
                  <Link key={`${it.src}-${i}`} href={it.href} prefetch={false} tabIndex={-1} title={it.label ? `${it.label} template` : undefined} className={tile}>
                    {img}
                    {it.label && (
                      <span className="absolute inset-x-0 bottom-0 translate-y-full bg-[#0d0b24]/90 px-3 py-2 text-[12px] font-semibold text-white transition-transform duration-300 group-hover:translate-y-0">
                        {it.label} template <span className="text-gold">→</span>
                      </span>
                    )}
                  </Link>
                ) : (
                  <div key={`${it.src}-${i}`} className={tile}>{img}</div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Light that follows the cursor */}
      <div className="pointer-events-none absolute inset-0 -z-10 transition-opacity duration-500" aria-hidden
        style={{ opacity: "var(--glow)", background: `radial-gradient(520px circle at var(--mx) var(--my), ${dark ? "rgba(255,255,255,0.10)" : "rgba(120,36,232,0.10)"}, transparent 62%)` }} />
      {/* A calm layer for the words, and soft edges */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden style={{ background: mask ?? MASK[tone] }} />

      {children}
    </section>
  );
}
