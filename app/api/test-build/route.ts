import "server-only";
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { generateSite, editSite, regenerateImagesPremium } from "@/lib/generator/generate";
import { recordPurchase } from "@/app/checkout/website/actions";
import { getPublishedSite, savePreviewSite, updateSiteBySlug } from "@/lib/db/records";
import { chargeTest } from "@/lib/payments/stripe";
import type { GeneratedSite } from "@/lib/generator/site-schema";

/**
 * GUARDED test/load endpoint — NOT a public feature. Each call is ONE step of a guest journey
 * and ONE real Vercel function, exactly as in production (where build, chat edit and premium
 * images are separate requests, each with its own 300s budget):
 *
 *   op "build"   → generateSite, then publish live after a real Stripe TEST charge
 *                  (mode "paid") or save an unpaid preview draft (mode "preview").
 *   op "edit"    → apply a chat edit to a saved draft (by slug).
 *   op "premium" → premium (Higgsfield Soul) image pass on a saved draft (by slug).
 *
 * Requires the secret START50_TEST_KEY in the body; a wrong/absent key is indistinguishable
 * from a missing route (404). Used only by scripts/loadtest-journey.mts.
 */
export const runtime = "nodejs";
export const maxDuration = 300;

function keyOk(provided: unknown): boolean {
  const expected = process.env.START50_TEST_KEY;
  if (!expected || typeof provided !== "string") return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function heroUrlOf(site: GeneratedSite): string | undefined {
  for (const page of site.pages) {
    for (const s of page.sections) {
      if ((s.kind === "hero" || s.kind === "pageHeader") && s.image?.url) return s.image.url;
    }
  }
  return undefined;
}

function imageCount(site: GeneratedSite): number {
  return (JSON.stringify(site).match(/"url":"https?:/g) ?? []).length;
}

export async function POST(req: Request) {
  const t0 = Date.now();
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "bad json" }, { status: 400 });
  }
  if (!keyOk(body.key)) return new NextResponse("Not found", { status: 404 });

  const op = body.op === "edit" ? "edit" : body.op === "premium" ? "premium" : "build";
  const done = (extra: Record<string, unknown>) => NextResponse.json({ ok: true, op, ...extra, ms: Date.now() - t0 });

  try {
    if (op === "build") {
      const idea = String(body.idea ?? "").slice(0, 2000);
      const email = String(body.email ?? "").slice(0, 120);
      const name = body.name ? String(body.name).slice(0, 80) : undefined;
      const mode: "paid" | "preview" = body.mode === "paid" ? "paid" : "preview";
      if (!idea) return NextResponse.json({ ok: false, error: "missing idea" }, { status: 400 });

      const site = await generateSite({ idea });
      const skin = site.design?.personality ?? null;
      const info = { mode, heroUrl: heroUrlOf(site), imgCount: imageCount(site) };

      if (mode === "paid") {
        const ref = await chargeTest(50, email);
        const res = await recordPurchase({ site, selected: [], email, name, skin, paymentRef: ref, sandbox: false, notify: false });
        if (!res.ok) throw new Error(res.error);
        return done({ ...info, orderId: res.orderId, slug: res.publicSlug, url: res.publicSlug ? `/s/${res.publicSlug}` : null, claimToken: res.claimToken });
      }
      const slug = await savePreviewSite(site, skin);
      return done({ ...info, slug, url: `/s/${slug}` });
    }

    // edit / premium operate on a saved draft.
    const slug = String(body.slug ?? "");
    const current = slug ? await getPublishedSite(slug) : null;
    if (!current) return NextResponse.json({ ok: false, error: "unknown slug" }, { status: 400 });

    if (op === "edit") {
      const instruction = String(body.edit ?? "").slice(0, 500);
      if (!instruction) return NextResponse.json({ ok: false, error: "missing edit" }, { status: 400 });
      const edited = await editSite(current, instruction);
      await updateSiteBySlug(slug, edited);
      return done({ slug, url: `/s/${slug}`, imgCount: imageCount(edited) });
    }

    const guidance = String(body.premium ?? "").slice(0, 500);
    const upgraded = await regenerateImagesPremium(current, guidance || undefined, 8);
    await updateSiteBySlug(slug, upgraded);
    return done({ slug, url: `/s/${slug}`, heroUrl: heroUrlOf(upgraded), imgCount: imageCount(upgraded) });
  } catch (e) {
    // 200 with ok:false so the harness tallies failures gracefully instead of throwing.
    return NextResponse.json(
      { ok: false, op, error: e instanceof Error ? e.message : String(e), ms: Date.now() - t0 },
      { status: 200 },
    );
  }
}
