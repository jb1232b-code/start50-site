"use client";

import { useRef, useState } from "react";
import { PALETTES, hexToHsl, hslToHex, isDarkColor, paletteFromColor, type Palette } from "@/lib/generator/palettes";

/**
 * Colour themes for the builder: preset palettes, plus a colour wheel — click or drag
 * anywhere on it and the whole site recolours live. Works with or without a template.
 */
export function ColorPanel({
  palette, onChange, onBeforeChange,
}: {
  palette: Palette | undefined;
  /** undefined = back to the site's original colours. */
  onChange: (p: Palette | undefined) => void;
  /** Called once before a change starts (the builder records an undo step). */
  onBeforeChange?: () => void;
}) {
  const [wheelOpen, setWheelOpen] = useState(palette?.id === "custom");
  const [dark, setDark] = useState(palette ? isDarkColor(palette.background) : false);
  // Where the marker sits on the wheel: hue (deg, 0 = top, clockwise) and saturation (0-100).
  const start = palette?.id === "custom" ? hexToHsl(palette.primary) : { h: 265, s: 70 };
  const [pick, setPick] = useState<{ h: number; s: number }>({ h: start.h, s: Math.max(20, start.s) });
  const wheel = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);

  function applyPick(h: number, s: number, isDark = dark) {
    setPick({ h, s });
    // One update per animation frame: the whole preview re-renders on every change.
    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => onChange(paletteFromColor(hslToHex(h, s, 50), isDark)));
  }

  function fromPointer(e: React.PointerEvent) {
    const el = wheel.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const h = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
    const s = Math.min(100, (Math.hypot(dx, dy) / (r.width / 2)) * 100);
    applyPick(h, s);
  }

  const SIZE = 176;
  const mr = (pick.s / 100) * (SIZE / 2), ma = (pick.h * Math.PI) / 180;
  const mx = SIZE / 2 + Math.sin(ma) * mr, my = SIZE / 2 - Math.cos(ma) * mr;

  return (
    <section className="rounded-2xl border bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-navy">Colours</h2>
        <span className="text-xs text-neutral-500">{palette ? palette.name : "Original"}</span>
      </div>
      <p className="mt-0.5 text-xs text-neutral-500">Pick a colour theme, or choose any colour on the wheel.</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => { onBeforeChange?.(); setWheelOpen(false); onChange(undefined); }}
          title="The colours your site was built with"
          className={`h-8 rounded-full px-3 text-xs font-semibold ring-1 transition ${!palette ? "bg-navy text-white ring-navy" : "bg-white text-neutral-600 ring-neutral-300 hover:bg-neutral-100"}`}
        >
          Original
        </button>
        {PALETTES.map((p) => (
          <button
            key={p.id}
            type="button"
            title={p.name}
            aria-label={`${p.name} colour theme`}
            onClick={() => { onBeforeChange?.(); setWheelOpen(false); setDark(isDarkColor(p.background)); onChange(p); }}
            className={`relative size-8 overflow-hidden rounded-full ring-2 transition hover:scale-110 ${palette?.id === p.id ? "ring-navy" : "ring-neutral-200"}`}
            style={{ background: p.background }}
          >
            <span className="absolute inset-y-0 right-0 w-1/2" style={{ background: p.primary }} />
            <span className="absolute bottom-0 right-0 h-1/2 w-1/2" style={{ background: p.accent }} />
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setWheelOpen((v) => !v)}
        className="mt-3 flex w-full items-center justify-between rounded-lg border border-neutral-300 px-3 py-2 text-xs font-semibold text-navy hover:bg-neutral-50"
      >
        <span className="flex items-center gap-2">
          <span className="size-4 rounded-full" style={{ background: "conic-gradient(red, yellow, lime, cyan, blue, magenta, red)" }} />
          Any colour — colour wheel
        </span>
        <span>{wheelOpen ? "Hide" : "Open"}</span>
      </button>

      {wheelOpen && (
        <div className="mt-3 flex items-center gap-4">
          <div
            ref={wheel}
            role="slider"
            aria-label="Colour wheel"
            aria-valuenow={Math.round(pick.h)}
            tabIndex={0}
            onPointerDown={(e) => { onBeforeChange?.(); (e.target as Element).setPointerCapture?.(e.pointerId); fromPointer(e); }}
            onPointerMove={(e) => { if (e.buttons === 1) fromPointer(e); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") applyPick((pick.h + 354) % 360, pick.s);
              if (e.key === "ArrowRight") applyPick((pick.h + 6) % 360, pick.s);
              if (e.key === "ArrowUp") applyPick(pick.h, Math.min(100, pick.s + 5));
              if (e.key === "ArrowDown") applyPick(pick.h, Math.max(0, pick.s - 5));
            }}
            className="relative shrink-0 cursor-crosshair touch-none rounded-full shadow-inner ring-1 ring-neutral-200"
            style={{
              width: SIZE, height: SIZE,
              background:
                "radial-gradient(circle closest-side, #fff 0%, rgba(255,255,255,0) 100%), " +
                "conic-gradient(hsl(0 100% 50%), hsl(60 100% 50%), hsl(120 100% 50%), hsl(180 100% 50%), hsl(240 100% 50%), hsl(300 100% 50%), hsl(360 100% 50%))",
            }}
          >
            <span
              className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow ring-1 ring-black/40"
              style={{ left: mx, top: my, background: hslToHex(pick.h, pick.s, 50) }}
            />
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-xs text-neutral-500">Click or drag. Your site changes as you move.</p>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-400">Background</p>
            <div className="grid grid-cols-2 gap-1.5">
              {([["Light", false], ["Dark", true]] as const).map(([label, isDark]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => { onBeforeChange?.(); setDark(isDark); applyPick(pick.h, pick.s, isDark); }}
                  className={`rounded-lg px-2 py-1.5 text-xs font-semibold ring-1 ${dark === isDark ? "bg-navy text-white ring-navy" : "bg-white text-neutral-600 ring-neutral-300"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            {palette?.id === "custom" && (
              <div className="flex gap-1">
                {[palette.background, palette.text, palette.primary, palette.accent].map((c, i) => (
                  <span key={i} title={c} className="h-5 flex-1 rounded ring-1 ring-neutral-200" style={{ background: c }} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
