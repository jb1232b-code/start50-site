"use client";

import { useEffect, useRef } from "react";

/**
 * Eases its content in when it is scrolled to. Content that is already on screen, or any
 * visit without JavaScript, shows normally: the hidden state is only applied after mount to
 * things that are still below the screen.
 */
export function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    el.classList.add("s50-reveal");
    // Shown when scrolled to, and also when the visitor has jumped past it, so nothing stays hidden.
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting || e.boundingClientRect.top < 0) { el.classList.add("is-in"); io.disconnect(); } }, { rootMargin: "0px 0px -8% 0px", threshold: [0, 0.01] });
    const onScroll = () => { if (el.getBoundingClientRect().top < window.innerHeight) { el.classList.add("is-in"); window.removeEventListener("scroll", onScroll); } };
    window.addEventListener("scroll", onScroll, { passive: true });
    io.observe(el);
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, []);
  return <div ref={ref} className={className} style={{ ["--d" as string]: `${delay}ms` }}>{children}</div>;
}

/** Lights up every `.s50-spot` card inside it at the point nearest the cursor. */
export function SpotlightGroup({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      ref.current?.querySelectorAll<HTMLElement>(".s50-spot").forEach((card) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--sx", `${(clientX - r.left).toFixed(0)}px`);
        card.style.setProperty("--sy", `${(clientY - r.top).toFixed(0)}px`);
      });
    });
  };
  const onLeave = () => {
    cancelAnimationFrame(frame.current);
    ref.current?.querySelectorAll<HTMLElement>(".s50-spot").forEach((card) => { card.style.setProperty("--sx", "-999px"); card.style.setProperty("--sy", "-999px"); });
  };
  return <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={className}>{children}</div>;
}

/**
 * A stage whose layers shift a little with the cursor, nearer layers more than farther ones.
 * Children read the cursor as --px and --py (each from -1 to 1), e.g.
 * style={{ transform: "translate3d(calc(var(--px) * 18px), calc(var(--py) * 12px), 0)" }}.
 */
export function ParallaxStage({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const set = (x: number, y: number) => { ref.current?.style.setProperty("--px", x.toFixed(3)); ref.current?.style.setProperty("--py", y.toFixed(3)); };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 2, y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => set(x, y));
  };
  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={() => set(0, 0)} className={className} style={{ ["--px" as string]: "0", ["--py" as string]: "0" }}>
      {children}
    </div>
  );
}

/** One layer of a ParallaxStage. `depth` is how many pixels it moves at the edge of the stage. */
export function Layer({ children, depth, className = "" }: { children: React.ReactNode; depth: number; className?: string }) {
  return (
    <div className={`transition-transform duration-500 ease-out will-change-transform ${className}`}
      style={{ transform: `translate3d(calc(var(--px) * ${depth}px), calc(var(--py) * ${Math.round(depth * 0.7)}px), 0)` }}>
      {children}
    </div>
  );
}
