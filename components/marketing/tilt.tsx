"use client";

import { useRef } from "react";

/**
 * A card that leans gently toward the cursor and catches a soft light where the cursor is.
 * Kept small (a few degrees) so it feels solid rather than toy-like. Touch screens and
 * people who ask for less motion get a normal, still card.
 */
export function Tilt({ children, className = "", max = 5 }: { children: React.ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.transform = `perspective(1100px) rotateX(${((0.5 - py) * max * 2).toFixed(2)}deg) rotateY(${((px - 0.5) * max * 2).toFixed(2)}deg) translateZ(0)`;
      el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
      el.style.setProperty("--go", "1");
    });
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    el.style.transform = "perspective(1100px) rotateX(0deg) rotateY(0deg)";
    el.style.setProperty("--go", "0");
  };

  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave}
      className={`relative transition-transform duration-300 ease-out will-change-transform [transform-style:preserve-3d] ${className}`}>
      {children}
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300" aria-hidden
        style={{ opacity: "var(--go, 0)", background: "radial-gradient(420px circle at var(--gx, 50%) var(--gy, 50%), rgba(255,255,255,0.28), transparent 60%)", mixBlendMode: "soft-light" }} />
    </div>
  );
}
