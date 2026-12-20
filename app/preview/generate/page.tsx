"use client";

import { useState, useEffect, useMemo } from "react";
import { runGenerate, runEdit } from "@/lib/generator/actions";
import { SiteRenderer } from "@/components/generator/site-renderer";
import { BuildingOverlay } from "@/components/generator/building-overlay";
import { PERSONALITIES, type PersonalityKey } from "@/lib/generator/personalities";
import { deriveDesign, sectionKindsOf } from "@/lib/generator/design-director";
import { matchIndustry } from "@/lib/catalog/industries";
import type { GeneratedSite, UploadedImage } from "@/lib/generator/site-schema";

const ALLOWED: Record<string, UploadedImage["mediaType"]> = {
  "image/png": "image/png",
  "image/jpeg": "image/jpeg",
  "image/webp": "image/webp",
  "image/gif": "image/gif",
};

/** Read a File into the { mediaType, base64 } shape the generator expects. */
function readImage(file: File): Promise<UploadedImage | null> {
  const mediaType = ALLOWED[file.type];
  if (!mediaType) return Promise.resolve(null);
  return new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => {
      const s = String(r.result);
      const comma = s.indexOf(",");
      resolve(comma === -1 ? null : { mediaType, data: s.slice(comma + 1) });
    };
    r.onerror = () => resolve(null);
    r.readAsDataURL(file);
  });
}

/**
 * Dev harness for the generator: describe a business (and optionally paste your
 * services or upload a menu/catalogue/screenshot) → Claude produces a
 * GeneratedSite → it renders live below. No DB yet; this proves idea → site.
 */
export default function GeneratePreviewPage() {
  const [idea, setIdea] = useState("");
  const [colour, setColour] = useState("");
  const [services, setServices] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [site, setSite] = useState<GeneratedSite | null>(null);
  const [ms, setMs] = useState<number | null>(null);
  const [personality, setPersonality] = useState<PersonalityKey | null>(null);
  const [shuffleN, setShuffleN] = useState(0);

  const design = useMemo(() => {
    if (!site) return undefined;
    return deriveDesign({
      slug: `${site.slug}~${shuffleN}`,
      industryId: site.design?.industry.id ?? matchIndustry(`${site.businessName} ${site.tagline ?? ""} ${idea}`).id,
      personality: personality ?? site.design?.personality,
      sectionKinds: sectionKindsOf(site),
    });
  }, [site, personality, shuffleN, idea]);

  // Chat-edit: refine the built site in plain language.
  const [editMsg, setEditMsg] = useState("");
  const [editing, setEditing] = useState(false);
  const [log, setLog] = useState<{ text: string; ok: boolean }[]>([]);

  // Restore the last generated site on load so a refresh/reopen keeps your work.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("start50:lastSite");
      if (saved) {
        const parsed = JSON.parse(saved) as GeneratedSite;
        setSite(parsed);
      }
    } catch { /* ignore */ }
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!idea.trim() || loading) return;
    setLoading(true);
    setError(null);
    const images = (await Promise.all(files.map(readImage))).filter(
      (x): x is UploadedImage => x !== null,
    );
    const res = await runGenerate({
      idea,
      colour: colour || undefined,
      services: services.trim() || undefined,
      images: images.length ? images : undefined,
    });
    setLoading(false);
    if (res.ok) {
      setSite(res.site);
      setMs(res.ms);
      setPersonality(null); // start on the Director's industry-suited look
      setShuffleN(0);
      try { localStorage.setItem("start50:lastSite", JSON.stringify(res.site)); } catch { /* ignore */ }
    } else {
      setError(res.error);
      setSite(null);
    }
    setLog([]);
  }

  async function onEdit(e: React.FormEvent) {
    e.preventDefault();
    const instruction = editMsg.trim();
    if (!instruction || !site || editing) return;
    setEditing(true);
    const res = await runEdit(site, instruction);
    setEditing(false);
    if (res.ok) {
      setSite(res.site);
      setMs(res.ms);
      setLog((l) => [...l, { text: instruction, ok: true }]);
      setEditMsg("");
      try { localStorage.setItem("start50:lastSite", JSON.stringify(res.site)); } catch { /* ignore */ }
    } else {
      setLog((l) => [...l, { text: `${instruction} — ${res.error}`, ok: false }]);
    }
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      {/* control bar */}
      <div className="sticky top-0 z-20 border-b bg-white/95 backdrop-blur">
        <form onSubmit={onSubmit} className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-3">
          <span className="font-bold text-neutral-800">Start50 builder</span>
          <input
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="Describe your business, e.g. a yoga studio in Bali for beginners"
            className="min-w-[280px] flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
          <input
            value={colour}
            onChange={(e) => setColour(e.target.value)}
            placeholder="colour (optional)"
            className="w-36 rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={loading || !idea.trim()}
            className="rounded-lg bg-neutral-900 px-5 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            {loading ? "Building…" : "Build my site"}
          </button>
          {ms !== null && !loading && <span className="text-xs text-neutral-500">built in {(ms / 1000).toFixed(1)}s</span>}

          {/* Second row: let the customer supply their real services by text or upload */}
          <div className="flex w-full flex-col gap-3 md:flex-row">
            <textarea
              value={services}
              onChange={(e) => setServices(e.target.value)}
              placeholder="Your services / paste a catalogue or price list (optional) — e.g. Gel Manicure $35 · Spa Pedicure $45 · Custom Nail Art from $60"
              rows={2}
              className="min-w-[280px] flex-1 resize-y rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
            <label className="flex cursor-pointer flex-col justify-center rounded-lg border border-dashed border-neutral-400 px-3 py-2 text-xs text-neutral-600 hover:bg-neutral-50">
              <span className="font-semibold">Upload menu / catalogue / screenshot</span>
              <span className="text-neutral-400">
                {files.length ? `${files.length} file(s) selected` : "PNG, JPG, WEBP — we read your services from it"}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                multiple
                className="hidden"
                onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
              />
            </label>
          </div>
        </form>
      </div>

      {/* result */}
      <div className="mx-auto max-w-5xl px-4 py-8">
        {loading && <BuildingOverlay />}
        {error && !loading && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            <strong>Couldn&apos;t build the site:</strong> {error}
          </div>
        )}
        {!loading && !error && !site && (
          <div className="rounded-xl border bg-white p-10 text-center text-neutral-500">
            Type a business idea above and press <strong>Build my site</strong>.
          </div>
        )}
        {site && !loading && (
          <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
            {/* Personality switcher + layout shuffle — same content, different look AND structure. */}
            <div className="flex flex-wrap items-center gap-1.5 border-b bg-neutral-50 px-4 py-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Look</span>
              {Object.values(PERSONALITIES).map((p) => (
                <button
                  key={p.key}
                  onClick={() => setPersonality(p.key)}
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                    design?.personality === p.key ? "bg-neutral-900 text-white" : "bg-white text-neutral-600 ring-1 ring-neutral-300 hover:bg-neutral-100"
                  }`}
                  title={p.blurb}
                >
                  {p.name}
                </button>
              ))}
              <button
                onClick={() => setShuffleN((n) => n + 1)}
                className="ml-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-semibold text-neutral-900 transition hover:brightness-95"
                title="Shuffle the layout structure"
              >
                ↻ Shuffle layout
              </button>
              {design && <span className="ml-auto font-mono text-[10px] text-neutral-400">{design.fingerprint.slice(0, 48)}…</span>}
            </div>
            <SiteRenderer site={site} design={design} />
          </div>
        )}
      </div>

      {/* Chat edit bar — "talk to the LLM to customise". Shown once a site exists. */}
      {site && (
        <div className="sticky bottom-0 z-20 border-t bg-white/95 backdrop-blur">
          <div className="mx-auto max-w-5xl px-4 py-3">
            {log.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {log.map((l, i) => (
                  <span
                    key={i}
                    className={`rounded-full px-2.5 py-1 text-xs ${
                      l.ok
                        ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                        : "bg-red-50 text-red-700 ring-1 ring-red-200"
                    }`}
                  >
                    {l.ok ? "✓ " : "✕ "}
                    {l.text}
                  </span>
                ))}
              </div>
            )}
            <form onSubmit={onEdit} className="flex items-center gap-3">
              <span className="hidden text-sm font-semibold text-neutral-700 sm:inline">
                Refine
              </span>
              <input
                value={editMsg}
                onChange={(e) => setEditMsg(e.target.value)}
                disabled={editing}
                placeholder='Tell me what to change — e.g. "add a pricing page", "make it warmer and gold", "add more detail to the services"'
                className="min-w-[280px] flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={editing || !editMsg.trim()}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-40"
              >
                {editing ? "Applying…" : "Send"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
