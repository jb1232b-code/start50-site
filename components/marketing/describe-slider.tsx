"use client";

import { useEffect, useState } from "react";

export interface DescribeSlide { image: string; headline: string; example: string }

/**
 * "How to describe your business", shown as large rotating photos with one bold line each,
 * instead of a paragraph of instructions. Rotates by itself; the dots let people step through.
 */
export function DescribeSlider({ slides }: { slides: DescribeSlide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((n) => (n + 1) % slides.length), 4200);
    return () => clearTimeout(t);
  }, [i, paused, slides.length]);

  return (
    <div
      className="relative aspect-[4/5] w-full max-w-md overflow-hidden rounded-3xl bg-navy shadow-2xl shadow-navy/30"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      role="group" aria-roledescription="carousel" aria-label="How to describe your business"
    >
      {slides.map((s, n) => (
        <div key={s.image} className={`absolute inset-0 transition-opacity duration-700 ${n === i ? "opacity-100" : "opacity-0"}`} aria-hidden={n !== i}>
          <img src={s.image} alt="" loading={n === 0 ? "eager" : "lazy"} className={`size-full object-cover transition-transform [transition-duration:5000ms] ease-out ${n === i ? "scale-105" : "scale-100"}`} />
          <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold">Step {n + 1} of {slides.length}</p>
            <p className="mt-2 text-balance text-4xl font-bold leading-[1.05] text-white md:text-[2.75rem]">{s.headline}</p>
            <p className="mt-3 inline-block rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-medium text-white backdrop-blur">&ldquo;{s.example}&rdquo;</p>
          </div>
        </div>
      ))}
      <div className="absolute right-5 top-5 flex gap-1.5">
        {slides.map((_, n) => (
          <button key={n} type="button" onClick={() => setI(n)} aria-label={`Show step ${n + 1}`} aria-current={n === i}
            className={`h-1.5 rounded-full transition-all ${n === i ? "w-7 bg-gold" : "w-1.5 bg-white/60 hover:bg-white"}`} />
        ))}
      </div>
    </div>
  );
}
