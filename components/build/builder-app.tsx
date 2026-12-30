"use client";

import { IdeaHelper } from "@/components/marketing/idea-helper";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MessageSquare, Loader2, Undo2, Redo2, Maximize2, Minimize2, SlidersHorizontal } from "lucide-react";
import { runGenerate, runEdit, runPremiumImages, type GenerateResult } from "@/lib/generator/actions";
import { runOwnerEdit, runOwnerPremium, publishOwnerSite } from "@/lib/portal/site-actions";
import { SiteRenderer } from "@/components/generator/site-renderer";
import { BuildingOverlay } from "@/components/generator/building-overlay";
import { PERSONALITIES, type PersonalityKey } from "@/lib/generator/personalities";
import { deriveDesign, sectionKindsOf } from "@/lib/generator/design-director";
import { matchIndustry } from "@/lib/catalog/industries";
import { classifyEdit } from "@/lib/generator/edit-intent";
import type { GeneratedSite } from "@/lib/generator/site-schema";
import { SOCIAL_PLATFORMS, type SocialKey } from "@/lib/generator/social";
import { ColorPanel } from "@/components/build/color-panel";
import { getPalette } from "@/lib/generator/palettes";
import {
  ADDONS,
  INSTANT_LAUNCH_INCLUDES,
  type AddonStatus,
} from "@/lib/content/website-addons";

/** Cost protection (council): cap free AI usage for non-paying visitors.
 *  TEMPORARILY OFF for testing (KM, 23 Dec 2026) — flip to `true` to restore
 *  the free-preview gate (3 previews/device, 5 content edits/build) at go-live. */
const FREE_PREVIEW_LIMITS = false;
const MAX_FREE_GENERATIONS = 3;
const MAX_FREE_EDITS = 5;
const BASE_PRICE = 50; // Instant Launch

const BUILD_KEY = "start50:build"; // handed to checkout
const GEN_COUNT_KEY = "start50:genCount";

type Phase = "intake" | "building" | "ready";

/** A template picked from the library: fixes the industry, look, layout and arrangement. */
type TemplatePick = { id: string; name: string; industry: string; industryLabel: string; look: string; layout: string; seed: string; hero?: string; palette?: string };

/**
 * A build in flight, remembered in the browser so the page can pick the website up if it lost
 * the build request: a reload, a phone that went to sleep, a dropped connection. The server
 * finishes the build either way and keeps the outcome under `id` (lib/generator/build-store.ts).
 */
const PENDING_KEY = "start50:pendingBuild";
type PendingBuild = { id: string; startedAt: number; idea: string; colour?: string; template?: TemplatePick };
/** The server allows one build 300s; after this a build that has not answered never will. */
const BUILD_WINDOW_MS = 330_000;

function readPending(): PendingBuild | null {
  try {
    const p = JSON.parse(localStorage.getItem(PENDING_KEY) ?? "null") as PendingBuild | null;
    return p && typeof p.id === "string" && typeof p.startedAt === "number" && typeof p.idea === "string" ? p : null;
  } catch { return null; }
}
function savePending(p: PendingBuild) { try { localStorage.setItem(PENDING_KEY, JSON.stringify(p)); } catch { /* ignore */ } }
function clearPending() { try { localStorage.removeItem(PENDING_KEY); } catch { /* ignore */ } }

function newBuildId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/**
 * The outcome of a build, however it reaches the page. `direct` is the build request itself;
 * alongside it (or alone, after a reload) the page asks the server every few seconds whether
 * the build has finished. Always settles: with the website, with the server's own error, or
 * with a plain "connection lost" once the build can no longer be running. Before this, a
 * dropped request left the "building" screen spinning for ever.
 */
function awaitBuild(buildId: string, startedAt: number, direct?: Promise<GenerateResult>): Promise<GenerateResult> {
  return new Promise((resolve) => {
    let done = false;
    let directOpen = Boolean(direct);
    const finish = (r: GenerateResult) => {
      if (done) return;
      done = true;
      clearInterval(timer);
      resolve(r);
    };
    direct?.then(finish, () => {
      directOpen = false;
      // Refused within seconds: the build never got going (most often a page left open across
      // an update of the site). Say so now instead of waiting five minutes for nothing.
      if (Date.now() - startedAt < 8_000) finish({ ok: false, error: "We couldn't start the build. Please reload this page and try again." });
    });
    const timer = setInterval(async () => {
      if (done) return;
      const age = Date.now() - startedAt;
      // An open request answers by itself; asking separately matters once it may have gone
      // quiet (a phone that slept never tells the page its request died).
      if (directOpen && age < 45_000) return;
      if (age > (directOpen ? 2 * BUILD_WINDOW_MS : BUILD_WINDOW_MS)) {
        finish({ ok: false, error: "We lost the connection while your website was being built. Your description is still here: press Build to try again." });
        return;
      }
      try {
        const res = await fetch(`/api/build/${buildId}`, { cache: "no-store" });
        const body = (await res.json()) as { state: "pending" } | { state: "ready"; result: GenerateResult };
        if (body.state === "ready") finish(body.result);
      } catch { /* offline for a moment: ask again */ }
    }, 5000);
  });
}

const EDIT_STATUSES = [
  "Reading your request…",
  "Updating your website…",
  "Applying your changes…",
  "Almost there…",
];

/**
 * When the server says it's at capacity ("busy"), nothing has failed — a slot just wasn't
 * free in time. Wait a few seconds and ask again (each attempt is a fresh request with its
 * own time budget), so a traffic spike costs the customer a longer wait, not an error.
 */
async function retryWhileBusy<T extends { ok: boolean; busy?: boolean }>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  let res = await fn();
  for (let i = 1; i < attempts && !res.ok && res.busy; i++) {
    await new Promise((r) => setTimeout(r, 6000));
    res = await fn();
  }
  return res;
}

/** Guarantee an async action settles, so the editor UI never hangs on a slow/killed call.
 *  The server allows a request 300s; an edit runs ~70-90s plus any wait for a free slot, so
 *  the old 90s cutoff reported "too long" on edits that were about to succeed. */
function withTimeout<T>(p: Promise<T>, ms = 280000): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error("timed-out")), ms)),
  ]);
}

const STATUS_BADGE: Record<AddonStatus, { label: string; cls: string }> = {
  auto: { label: "Add now", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  assisted: { label: "On request", cls: "bg-amber-50 text-amber-700 ring-amber-200" },
  soon: { label: "Coming soon", cls: "bg-neutral-100 text-neutral-500 ring-neutral-200" },
};

export function BuilderApp({
  seedIdea,
  seedIndustry,
  edit,
  template,
}: {
  seedIdea?: string;
  seedIndustry?: string;
  /** Picked from the template library: fixes the industry, look, layout and arrangement.
   *  While active, the Layout row and Shuffle are hidden (Looks stay). */
  template?: TemplatePick;
  /** Owner editing their PUBLISHED site from the dashboard: starts from the live site, no
   *  checkout, changes go live only when they press Publish. */
  edit?: { siteId: string; site: GeneratedSite; liveUrl: string };
}) {
  const router = useRouter();

  const [phase, setPhase] = useState<Phase>(edit ? "ready" : "intake");
  const [idea, setIdea] = useState(
    seedIdea ?? (template ? `A ${template.industryLabel.toLowerCase()} business` : seedIndustry ? `A ${seedIndustry.toLowerCase()} business` : ""),
  );
  const [colour, setColour] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [site, setSite] = useState<GeneratedSite | null>(edit?.site ?? null);
  const [publishing, setPublishing] = useState(false);
  const [publishMsg, setPublishMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [personality, setPersonality] = useState<PersonalityKey | null>(null);
  const [shuffleN, setShuffleN] = useState(0);
  const [archetype, setArchetype] = useState<string | null>(null); // null = Director picks
  // Template in force: its arrangement seed, and the layout controls stay hidden.
  const [templateSeed, setTemplateSeed] = useState<string | null>(template?.seed ?? null);
  const layoutLocked = templateSeed !== null;
  const [templateHero, setTemplateHero] = useState<string | null>(template?.hero ?? null);

  // Undo/redo: snapshot the design-relevant state before each change so any
  // refinement — content edit, look swap, layout re-roll, archetype — steps back.
  type Snapshot = { site: GeneratedSite | null; personality: PersonalityKey | null; shuffleN: number; archetype: string | null };
  const [past, setPast] = useState<Snapshot[]>([]);
  const [future, setFuture] = useState<Snapshot[]>([]);
  const snapshot = (): Snapshot => ({ site, personality, shuffleN, archetype });
  function pushUndo() { setPast((p) => [...p, snapshot()].slice(-5)); setFuture([]); }
  function resetHistory() { setPast([]); setFuture([]); }
  function applySnap(s: Snapshot) { setSite(s.site); setPersonality(s.personality); setShuffleN(s.shuffleN); setArchetype(s.archetype); }
  function undo() {
    if (!past.length) return;
    const prev = past[past.length - 1];
    setFuture((f) => [snapshot(), ...f]);
    setPast((p) => p.slice(0, -1));
    applySnap(prev);
  }
  function redo() {
    if (!future.length) return;
    const next = future[0];
    setPast((p) => [...p, snapshot()]);
    setFuture((f) => f.slice(1));
    applySnap(next);
  }

  const [editMsg, setEditMsg] = useState("");
  const [editing, setEditing] = useState(false);
  const [fullPreview, setFullPreview] = useState(false); // expand the site to full width
  const [editsUsed, setEditsUsed] = useState(0);
  const [log, setLog] = useState<{ text: string; ok: boolean }[]>([]);
  const [editStatus, setEditStatus] = useState(EDIT_STATUSES[0]);

  // Cycle the "making edits" status while an edit is in flight, so the user always sees
  // progress rather than a frozen screen.
  useEffect(() => {
    if (!editing) return;
    setEditStatus(EDIT_STATUSES[0]);
    let i = 0;
    const id = setInterval(() => {
      i = Math.min(i + 1, EDIT_STATUSES.length - 1);
      setEditStatus(EDIT_STATUSES[i]);
    }, 4000);
    return () => clearInterval(id);
  }, [editing]);

  const [selected, setSelected] = useState<Set<string>>(new Set());

  /**
   * The DesignSpec the preview renders — recomputed locally (no AI call) from the
   * site + chosen personality (null = let the Director pick by industry) + a shuffle
   * counter. Changing the Look or shuffling just changes these inputs.
   */
  const design = useMemo(() => {
    if (!site) return undefined;
    // Default view uses the server-attached design verbatim, so the builder preview
    // matches the published site exactly. Overriding the Look or shuffling re-derives.
    if (site.design && personality === null && shuffleN === 0 && archetype === null) return site.design;
    // A template's hero composition applies to its classic layout until the customer shuffles.
    const d = deriveDesign({
      slug: shuffleN ? `${site.slug}~${shuffleN}` : site.slug,
      industryId: site.design?.industry.id ?? matchIndustry(`${site.businessName} ${site.tagline ?? ""} ${idea}`).id,
      personality: personality ?? site.design?.personality,
      archetype: archetype ?? undefined,
      sectionKinds: sectionKindsOf(site),
      lockSeed: templateSeed && shuffleN === 0 ? templateSeed : undefined,
    });
    return templateHero && shuffleN === 0 && d.layout.archetype === "classic"
      ? { ...d, layout: { ...d.layout, sectionVariants: { ...d.layout.sectionVariants, hero: templateHero } } }
      : d;
  }, [site, personality, shuffleN, archetype, idea, templateSeed, templateHero]);

  // Restore a build in progress (so a refresh keeps the preview, selections, the edit
  // counter AND the undo/redo history — the whole editing session survives a reload).
  useEffect(() => {
    if (edit) return; // editing a published site: never mix in a local draft
    // A build was in flight when this page was (re)loaded: wait for it instead of showing an
    // empty form. Arriving with a different idea in the address means they moved on.
    const pending = readPending();
    if (pending && Date.now() - pending.startedAt < BUILD_WINDOW_MS && (!seedIdea || seedIdea === pending.idea)) {
      let live = true;
      setIdea(pending.idea);
      setColour(pending.colour ?? "");
      setPhase("building");
      void awaitBuild(pending.id, pending.startedAt).then((res) => { if (live) settleBuild(res, pending.template ?? template); });
      return () => { live = false; };
    }
    clearPending();
    try {
      const saved = localStorage.getItem(BUILD_KEY);
      if (saved) {
        const b = JSON.parse(saved) as {
          site: GeneratedSite; selected?: string[]; personality?: PersonalityKey; shuffleN?: number;
          archetype?: string; skin?: string; editsUsed?: number; past?: Snapshot[]; future?: Snapshot[];
          templateSeed?: string | null; templateHero?: string | null;
        };
        if (b.site) {
          setSite(b.site);
          // Back-compat: older builds stored `skin` (which maps 1:1 to a personality).
          setPersonality(b.personality ?? (b.skin as PersonalityKey) ?? null);
          setShuffleN(b.shuffleN ?? 0);
          setArchetype(b.archetype ?? null);
          if (!template) { setTemplateSeed(b.templateSeed ?? null); setTemplateHero(b.templateHero ?? null); }
          setSelected(new Set(b.selected ?? []));
          setEditsUsed(b.editsUsed ?? 0);
          setPast(Array.isArray(b.past) ? b.past : []);
          setFuture(Array.isArray(b.future) ? b.future : []);
          setPhase("ready");
        }
      }
    } catch { /* ignore */ }
  }, []);

  // Persist the build whenever it, the selections, the counter or the history change.
  // Undo/redo history is capped (keep the last 5 steps each way) so it survives a refresh
  // without bloating storage.
  useEffect(() => {
    if (!site || edit) return;
    try {
      localStorage.setItem(BUILD_KEY, JSON.stringify({
        site, selected: [...selected], personality, shuffleN, archetype, templateSeed, templateHero,
        editsUsed, past: past.slice(-5), future: future.slice(0, 5),
      }));
    } catch { /* ignore */ }
  }, [site, selected, personality, shuffleN, archetype, templateSeed, templateHero, editsUsed, past, future]);

  function genCount(): number {
    try { return Number(localStorage.getItem(GEN_COUNT_KEY) ?? "0"); } catch { return 0; }
  }
  function bumpGenCount() {
    try { localStorage.setItem(GEN_COUNT_KEY, String(genCount() + 1)); } catch { /* ignore */ }
  }

  async function onGenerate() {
    if (!idea.trim() || phase === "building") return;
    if (FREE_PREVIEW_LIMITS && genCount() >= MAX_FREE_GENERATIONS) {
      setError(
        "You've used your free website previews on this device. Publish your site to keep building, or come back later.",
      );
      return;
    }
    setError(null);
    setPhase("building");
    // A template card seeds an explicit industry; otherwise the server infers it from
    // the idea. Either way the blueprint drives content + the Director's structure.
    const industryId = template ? template.industry : seedIndustry ? matchIndustry(seedIndustry).id : undefined;
    const buildId = newBuildId();
    const startedAt = Date.now();
    savePending({ id: buildId, startedAt, idea, colour: colour.trim() || undefined, template });
    const direct = retryWhileBusy(() => runGenerate({ idea, industryId, colour: colour.trim() || undefined }, buildId));
    settleBuild(await awaitBuild(buildId, startedAt, direct), template);
  }

  /** A build has an outcome (from its own request, or picked up after a reload): show it. */
  function settleBuild(res: GenerateResult, tpl: TemplatePick | undefined) {
    clearPending();
    if (res.ok) {
      bumpGenCount();
      // A template also brings its colour theme (the customer can change it under Colours).
      const tplPalette = getPalette(tpl?.palette);
      setSite(tplPalette ? { ...res.site, palette: tplPalette } : res.site);
      setTemplateHero(tpl?.hero ?? null);
      // A template fixes the look, layout and arrangement; otherwise the Director picks.
      setPersonality(tpl ? (tpl.look as PersonalityKey) : null);
      setShuffleN(0);
      setArchetype(tpl ? tpl.layout : null);
      setTemplateSeed(tpl?.seed ?? null);
      setEditsUsed(0);
      setLog([]);
      resetHistory(); // a fresh build is a new undo baseline
      setPhase("ready");
    } else {
      setError(res.error);
      setPhase("intake");
    }
  }

  async function onEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!site || !editMsg.trim() || editing) return;
    const instruction = editMsg.trim();
    const intent = classifyEdit(instruction);

    // Layout re-roll and look swap are handled locally by the Director — no AI call,
    // no content regen, and they don't consume a free content edit.
    if (intent.kind === "layout" && layoutLocked) {
      setEditMsg("");
      setLog((l) => [...l, { text: "The layout comes from your template — pick another template to change it, or switch the Look above.", ok: false }]);
      return;
    }
    if (intent.kind === "layout") {
      pushUndo();
      setShuffleN((n) => n + 1);
      setEditMsg("");
      setLog((l) => [...l, { text: `↻ ${instruction}`, ok: true }]);
      return;
    }
    if (intent.kind === "look") {
      pushUndo();
      setPersonality(intent.personality);
      setEditMsg("");
      setLog((l) => [...l, { text: `look → ${PERSONALITIES[intent.personality].name}`, ok: true }]);
      return;
    }

    // "Make the photos premium / use real AI images" → re-source imagery via the
    // Higgsfield AI API. No content/layout change; reuses prior AI images for free.
    if (intent.kind === "premium-images") {
      setEditing(true);
      setEditMsg("");
      setLog((l) => [...l, { text: `✨ ${instruction}`, ok: true }]);
      try {
        const res = await withTimeout(edit ? runOwnerPremium(edit.siteId, site, instruction) : runPremiumImages(site, instruction));
        if (res.ok) {
          pushUndo();
          setSite(res.site);
        } else {
          setLog((l) => [...l, { text: `${instruction} — ${res.error}`, ok: false }]);
        }
      } catch {
        setLog((l) => [...l, { text: "That took too long — premium images can be slow. Try again, or a smaller change.", ok: false }]);
      } finally {
        setEditing(false);
      }
      return;
    }

    // Content / colour / image change → the structure-preserving LLM edit.
    if (FREE_PREVIEW_LIMITS && editsUsed >= MAX_FREE_EDITS) {
      setEditMsg("");
      setLog((l) => [...l, { text: "Publish to unlock more content edits", ok: false }]);
      return;
    }
    setEditing(true);
    setEditMsg("");
    // Echo the new instruction straight away so it's clearly the latest request being
    // worked on (not left looking like the previous edit is still running).
    setLog((l) => [...l, { text: instruction, ok: true }]);
    try {
      const res = await withTimeout(retryWhileBusy(() => (edit ? runOwnerEdit(edit.siteId, site, instruction) : runEdit(site, instruction)), 2));
      if (res.ok) {
        pushUndo();
        setSite(res.site);
        setEditsUsed((n) => n + 1);
      } else {
        setLog((l) => [...l, { text: res.error, ok: false }]);
      }
    } catch {
      setLog((l) => [...l, { text: "That took too long to apply. Please try again, or describe a smaller change.", ok: false }]);
    } finally {
      setEditing(false);
    }
  }

  /** Re-roll the STRUCTURE (nav/hero/section layouts) while keeping content + look.
   *  No AI call — bumping the seed makes the Director pick a fresh variant combo. */
  function onShuffle() {
    pushUndo();
    setShuffleN((n) => n + 1);
  }

  function toggleAddon(id: string, status: AddonStatus) {
    if (status === "soon") return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const total = useMemo(() => {
    let t = BASE_PRICE;
    for (const a of ADDONS) if (selected.has(a.id)) t += a.price;
    return t;
  }, [selected]);

  const editsLeft = Math.max(0, MAX_FREE_EDITS - editsUsed);

  function startOver() {
    try { localStorage.removeItem(BUILD_KEY); } catch { /* ignore */ }
    setSite(null);
    setPersonality(null);
    setShuffleN(0);
    setArchetype(null);
    setTemplateSeed(template?.seed ?? null);
    setTemplateHero(template?.hero ?? null);
    setSelected(new Set());
    setLog([]);
    setEditsUsed(0);
    resetHistory();
    setPhase("intake");
  }

  /** Owner edit mode: write the current site (with the chosen look/layout) to the live address. */
  async function publish() {
    if (!site || !edit || publishing) return;
    setPublishing(true);
    setPublishMsg(null);
    const res = await publishOwnerSite(edit.siteId, { ...site, design: design ?? site.design });
    setPublishing(false);
    setPublishMsg(res.ok ? { ok: true, text: "Published. Your live site is updated." } : { ok: false, text: res.error });
  }

  function goCheckout() {
    try {
      // Publish what the customer is LOOKING AT: the chosen look/layout/arrangement is written
      // into the site. (It used to be dropped here, so the live site reverted to the automatic
      // design instead of the one the customer picked.)
      const chosen = site && design ? { ...site, design } : site;
      localStorage.setItem(BUILD_KEY, JSON.stringify({ site: chosen, selected: [...selected], personality, shuffleN, archetype, templateSeed, total }));
    } catch { /* ignore */ }
    router.push("/checkout/website");
  }

  /* ---------- INTAKE ---------- */
  if (phase === "intake") {
    return (
      <div className="min-h-screen bg-navy text-white">
        <div className="pointer-events-none fixed inset-0 bg-navy-radial opacity-80" aria-hidden />
        <div className="pointer-events-none fixed inset-0 bg-dotgrid opacity-30" aria-hidden />
        <header className="relative z-10 border-b border-white/10">
          <div className="container flex items-center justify-between py-4">
            <Link href="/" className="flex items-center gap-2">
              <img src="/img/logo.png" alt="Start50" className="h-8 w-auto" />
              <span className="text-lg font-bold">Start50</span>
            </Link>
            <span className="text-sm text-white/60">Instant Launch · $50</span>
          </div>
        </header>

        <main className="relative z-10 container flex min-h-[calc(100vh-73px)] flex-col items-center justify-center py-12">
          <div className="w-full max-w-2xl text-center">
            {(template || seedIndustry) && (
              <span className="mb-4 inline-block rounded-full bg-white/10 px-4 py-1 text-sm font-semibold text-gold">
                {template ? `Template: ${template.name} · ${template.industryLabel}` : seedIndustry}
              </span>
            )}
            <h1 className="text-balance text-3xl font-bold md:text-5xl">
              Have an idea? <span className="text-gradient-brand">Let&apos;s build it.</span>
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-white/75">
              Tell us about your business in a sentence or two. We&apos;ll build your website in
              minutes — then you refine it by chat.
            </p>

            <div className="mt-8 rounded-2xl bg-white/5 p-5 ring-1 ring-white/10 backdrop-blur">
              <textarea
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="e.g. a cosy coffee roastery in Melbourne known for single-origin beans and weekend brunch"
                rows={3}
                className="w-full resize-y rounded-xl border-0 bg-white/95 p-4 text-base text-navy outline-none ring-1 ring-white/20 placeholder:text-neutral-400 focus:ring-2 focus:ring-gold"
              />
              <div className="mt-3">
                <IdeaHelper onPick={setIdea} />
              </div>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input
                  value={colour}
                  onChange={(e) => setColour(e.target.value)}
                  placeholder="Brand colour (optional) — e.g. warm terracotta"
                  className="flex-1 rounded-xl border-0 bg-white/95 px-4 py-3 text-sm text-navy outline-none ring-1 ring-white/20 placeholder:text-neutral-400 focus:ring-2 focus:ring-gold"
                />
                <button
                  onClick={onGenerate}
                  disabled={!idea.trim()}
                  className="rounded-xl bg-gold px-7 py-3 text-base font-bold text-navy transition hover:brightness-105 disabled:opacity-40"
                >
                  Build my website →
                </button>
              </div>
            </div>

            {error && (
              <p className="mt-4 rounded-xl bg-red-500/15 px-4 py-3 text-sm text-red-200 ring-1 ring-red-400/30">
                {error}
              </p>
            )}
            {!template && (
              <p className="mt-5 text-sm text-white/70">
                Rather start from a finished design?{" "}
                <Link href="/templates" className="font-semibold text-gold underline-offset-2 hover:underline">Browse 1,200+ templates</Link>
              </p>
            )}
            <p className="mt-3 text-xs text-white/50">
              No account needed to start · Free preview · Pay only when you&apos;re happy
            </p>
          </div>
        </main>
      </div>
    );
  }

  /* ---------- BUILDING ---------- */
  if (phase === "building") {
    return (
      <div className="min-h-screen bg-neutral-100">
        <div className="container py-10">
          <BuildingOverlay />
        </div>
      </div>
    );
  }

  /* ---------- READY ---------- */
  return (
    <div className="min-h-screen bg-neutral-100">
      {/* App bar */}
      <header className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-2">
            <img src="/img/logo.png" alt="Start50" className="h-7 w-auto" />
            <span className="font-bold text-navy">Start50</span>
          </Link>
          <span className="hidden text-sm text-neutral-400 sm:inline">{edit ? "/ Editing your live site" : "/ Your website"}</span>
          {edit && <Link href="/portal" className="text-xs font-semibold text-violet hover:underline">← Dashboard</Link>}

          <div className="ml-auto flex flex-wrap items-center gap-1.5">
            <span className="hidden text-xs font-semibold uppercase tracking-wide text-neutral-400 sm:inline">
              Look
            </span>
            {Object.values(PERSONALITIES).map((p) => (
              <button
                key={p.key}
                onClick={() => { pushUndo(); setPersonality(p.key); }}
                title={p.blurb}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                  design?.personality === p.key
                    ? "bg-navy text-white"
                    : "bg-white text-neutral-600 ring-1 ring-neutral-300 hover:bg-neutral-100"
                }`}
              >
                {p.name}
              </button>
            ))}
            {/* A template fixes the page layout, so its controls are hidden; Looks stay. */}
            {!layoutLocked && (<>
            <span className="ml-2 hidden text-xs font-semibold uppercase tracking-wide text-neutral-400 sm:inline">
              Layout
            </span>
            {([
              ["classic", "Classic", "Classic stacked layout"],
              ["magazine", "Magazine", "Editorial magazine layout (asymmetric masthead, index lists)"],
              ["immersive", "Immersive", "Full-bleed photography with a floating overlay menu"],
              ["siderail", "Side rail", "Fixed vertical menu on the side, content scrolls"],
              ["gallery", "Gallery", "Bento mosaic of floating image tiles"],
            ] as const).map(([a, label, tip]) => (
              <button
                key={a}
                onClick={() => { pushUndo(); setArchetype(a); }}
                title={tip}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                  (design?.layout.archetype ?? "classic") === a
                    ? "bg-navy text-white"
                    : "bg-white text-neutral-600 ring-1 ring-neutral-300 hover:bg-neutral-100"
                }`}
              >
                {label}
              </button>
            ))}
            <button
              onClick={onShuffle}
              title="Shuffle the layout — try a different structure for this look"
              className="ml-1 inline-flex items-center gap-1 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-navy transition hover:brightness-95"
            >
              ↻ Shuffle layout
            </button>
            </>)}
            <button
              onClick={undo}
              disabled={!past.length}
              title="Undo the last change"
              className="ml-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-neutral-600 ring-1 ring-neutral-300 transition hover:bg-neutral-100 disabled:opacity-30"
            >
              <Undo2 className="size-3.5" /> Undo{past.length ? ` (${past.length})` : ""}
            </button>
            <button
              onClick={redo}
              disabled={!future.length}
              title="Redo"
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-neutral-600 ring-1 ring-neutral-300 transition hover:bg-neutral-100 disabled:opacity-30"
            >
              <Redo2 className="size-3.5" /> Redo{future.length ? ` (${future.length})` : ""}
            </button>
            <button
              onClick={() => setFullPreview((v) => !v)}
              title={fullPreview ? "Show the edit & checkout panel" : "See your full website — hide the side panel"}
              className="ml-1 inline-flex items-center gap-1 rounded-full bg-navy px-3 py-1 text-xs font-semibold text-white transition hover:opacity-90"
            >
              {fullPreview ? <><Minimize2 className="size-3.5" /> Exit full view</> : <><Maximize2 className="size-3.5" /> Full preview</>}
            </button>
            {!edit && (
              <button
                onClick={startOver}
                className="ml-1 rounded-full px-3 py-1 text-xs font-semibold text-neutral-500 hover:bg-neutral-100"
              >
                Start over
              </button>
            )}
          </div>
        </div>
      </header>

      <div className={`mx-auto px-4 py-5 lg:h-[calc(100vh-57px)] lg:py-4 ${fullPreview ? "max-w-[1400px]" : "max-w-7xl"}`}>
       <div className={`grid h-full gap-5 ${fullPreview ? "lg:grid-cols-1" : "lg:grid-cols-[1fr_380px]"}`}>
        {/* Live preview */}
        <div className="overflow-hidden rounded-2xl border bg-white shadow-sm lg:h-full lg:overflow-y-auto">
          {site && <SiteRenderer site={site} design={design} />}
        </div>

        {/* Side panel — scrolls independently; checkout stays pinned at the bottom. Hidden in full-preview. */}
        <aside className={`flex min-h-0 flex-col gap-4 lg:h-full ${fullPreview ? "hidden" : ""}`}>
         <div className="space-y-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-1">
          {/* Refine */}
          <section className={`relative overflow-hidden rounded-2xl border bg-white p-4 shadow-sm transition ${editing ? "ring-2 ring-violet/40" : ""}`}>
            {editing && (
              <div className="pointer-events-none absolute inset-x-0 top-0 h-1 overflow-hidden" aria-hidden>
                <div className="s50-roam h-full w-1/3 rounded-full bg-brand-gradient" />
              </div>
            )}
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-navy">
                <MessageSquare className="size-4 text-violet" /> Refine by chat
              </h2>
              <span className="text-xs text-neutral-500" title="Layout re-rolls and look swaps are always free; content edits use the counter">{FREE_PREVIEW_LIMITS ? `${editsLeft} content edits left · looks free` : "Edit freely · looks free"}</span>
            </div>

            {editing ? (
              <div className="mt-3 flex items-center gap-3 rounded-xl bg-violet/5 px-3 py-3 ring-1 ring-violet/15">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-white">
                  <Loader2 className="size-4 animate-spin" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-navy">{editStatus}</p>
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-violet/10">
                    <div className="s50-prog h-full w-1/3 rounded-full bg-brand-gradient" />
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={onEdit} className="mt-3 flex gap-2">
                <input
                  value={editMsg}
                  onChange={(e) => setEditMsg(e.target.value)}
                  placeholder='e.g. "different layout", "make it minimal", "add a menu page"'
                  className="min-w-0 flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={!editMsg.trim()}
                  className="rounded-lg bg-violet px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
                >
                  Send
                </button>
              </form>
            )}

            {log.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {log.slice(-6).map((l, i) => (
                  <span
                    key={i}
                    className={`rounded-full px-2.5 py-1 text-xs ring-1 ${
                      l.ok
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                        : "bg-red-50 text-red-700 ring-red-200"
                    }`}
                  >
                    {l.ok ? "✓ " : "✕ "}
                    {l.text}
                  </span>
                ))}
              </div>
            )}

            <style>{`
              @keyframes s50-roam { 0% { transform: translateX(-120%); } 100% { transform: translateX(420%); } }
              .s50-roam { animation: s50-roam 1.3s ease-in-out infinite; }
              @keyframes s50-prog { 0% { transform: translateX(-120%); } 100% { transform: translateX(360%); } }
              .s50-prog { animation: s50-prog 1.1s ease-in-out infinite; }
            `}</style>
          </section>

          {/* Colour themes + colour wheel */}
          {site && (
            <ColorPanel
              palette={site.palette}
              onBeforeChange={pushUndo}
              onChange={(pal) => setSite((cur) => (cur ? { ...cur, palette: pal } : cur))}
            />
          )}

          {/* Social links — shown at the bottom of every page of the site */}
          {site && (
            <section className="rounded-2xl border bg-white p-4 shadow-sm">
              <h2 className="text-sm font-bold text-navy">Social links</h2>
              <p className="mt-0.5 text-xs text-neutral-500">
                Paste your page address or just your handle. Leave one empty and its icon opens the platform&apos;s home page.
              </p>
              <div className="mt-3 space-y-2">
                {SOCIAL_PLATFORMS.map((p) => (
                  <label key={p.key} className="flex items-center gap-2">
                    <span className="w-20 shrink-0 text-xs font-semibold text-navy">{p.label}</span>
                    <input
                      value={site.social?.[p.key as SocialKey] ?? ""}
                      onChange={(e) => {
                        const v = e.target.value.slice(0, 200);
                        setSite((cur) => (cur ? { ...cur, social: { ...cur.social, [p.key]: v || undefined } } : cur));
                      }}
                      placeholder={p.key === "linkedin" ? "linkedin.com/company/yourname" : "@yourname"}
                      className="min-w-0 flex-1 rounded-lg border border-neutral-300 px-3 py-1.5 text-sm"
                    />
                  </label>
                ))}
              </div>
            </section>
          )}

          {!edit && (<>
          {/* Plan + total */}
          <section className="rounded-2xl border bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-navy">Instant Launch</h2>
                <p className="text-xs text-neutral-500">Your website, live fast.</p>
              </div>
              <span className="text-xl font-extrabold text-navy">${BASE_PRICE}</span>
            </div>
            <ul className="mt-3 grid grid-cols-1 gap-1 text-xs text-neutral-600">
              {INSTANT_LAUNCH_INCLUDES.slice(0, 6).map((f) => (
                <li key={f} className="flex items-start gap-1.5">
                  <span className="mt-0.5 text-emerald-500">✓</span> {f}
                </li>
              ))}
            </ul>
          </section>

          {/* Add features */}
          <section className="rounded-2xl border bg-white p-4 shadow-sm">
            <h2 className="text-sm font-bold text-navy">Add features</h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Pick extras now or add them later from your dashboard.
            </p>
            <div className="mt-3 space-y-1.5">
              {ADDONS.map((a) => {
                const on = selected.has(a.id);
                const badge = STATUS_BADGE[a.status];
                const disabled = a.status === "soon";
                return (
                  <button
                    key={a.id}
                    onClick={() => toggleAddon(a.id, a.status)}
                    disabled={disabled}
                    title={a.blurb}
                    className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left transition ${
                      on
                        ? "border-violet bg-violet/5"
                        : "border-neutral-200 hover:border-neutral-300"
                    } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
                  >
                    <span
                      className={`flex size-4 shrink-0 items-center justify-center rounded border text-[10px] ${
                        on ? "border-violet bg-violet text-white" : "border-neutral-300 text-transparent"
                      }`}
                    >
                      ✓
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-navy">{a.name}</span>
                      <span className={`mt-0.5 inline-block rounded-full px-1.5 py-0.5 text-[10px] font-semibold ring-1 ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs font-bold text-navy">
                      {a.from ? "from " : ""}${a.price}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
          </>)}
         </div>

          {edit ? (
            <section className="shrink-0 rounded-2xl border bg-white p-4 shadow-sm">
              <p className="text-sm font-semibold text-navy">Publish your changes</p>
              <p className="mt-0.5 text-xs text-neutral-500">Nothing changes on your live site until you publish.</p>
              <button
                onClick={publish}
                disabled={publishing || editing}
                className="mt-3 w-full rounded-xl bg-gold py-3 text-base font-bold text-navy transition hover:brightness-105 disabled:opacity-60"
              >
                {publishing ? "Publishing…" : "Publish changes"}
              </button>
              {publishMsg && <p className={`mt-2 text-center text-xs ${publishMsg.ok ? "text-emerald-700" : "text-red-600"}`}>{publishMsg.text}</p>}
              <a href={edit.liveUrl} target="_blank" rel="noopener" className="mt-2 block text-center text-xs font-semibold text-violet hover:underline">Open my live site ↗</a>
            </section>
          ) : (<>
          {/* Checkout — pinned so it's always reachable */}
          <section className="shrink-0 rounded-2xl border bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-neutral-600">Total today</span>
              <span className="text-2xl font-extrabold text-navy">${total}</span>
            </div>
            <button
              onClick={goCheckout}
              className="mt-3 w-full rounded-xl bg-gold py-3 text-base font-bold text-navy transition hover:brightness-105"
            >
              Continue to checkout →
            </button>
            <p className="mt-2 text-center text-[11px] text-neutral-400">
              No account needed to pay · you create one after, to manage your site
            </p>
          </section>
          </>)}
        </aside>
       </div>
      </div>

      {/* Full-preview mode hides the side panel — keep a floating buy CTA so a customer
          admiring their whole site can still go live without exiting the view. */}
      {fullPreview && !edit && (
        <button
          onClick={goCheckout}
          className="fixed bottom-6 right-6 z-40 rounded-full bg-gold px-6 py-3 text-base font-bold text-navy shadow-xl ring-2 ring-white transition hover:brightness-105"
        >
          Continue to checkout · ${total} →
        </button>
      )}
    </div>
  );
}
