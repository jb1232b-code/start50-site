import "server-only";
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { generateSite, editSite, regenerateImagesPremium } from "@/lib/generator/generate";
import { recordPurchase } from "@/app/checkout/website/actions";
import { savePreviewSite } from "@/lib/db/records";
import { chargeTest } from "@/lib/payments/stripe";
import type { GeneratedSite } from "@/lib/generator/site-schema";

/**
 * GUARDED test/load endpoint — NOT a public feature. One real Vercel function per call, so a
 * concurrent burst faithfully exercises the production stack (300s cap, the admission gate,
 * Anthropic/Higgsfield/Stripe/Supabase). Drives a full guest journey:
 *   generateSite → [editSite] → [regenerateImagesPremium] → publish (paid) or preview (draft).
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

  const idea = String(body.idea ?? "").slice(0, 2000);
  const email = String(body.email ?? "").slice(0, 120);
  const name = body.name ? String(body.name).slice(0, 80) : undefined;
  const mode: "paid" | "preview" = body.mode === "paid" ? "paid" : "preview";
  const edit = body.edit ? String(body.edit).slice(0, 500) : undefined;
  const premium = body.premium ? String(body.premium).slice(0, 500) : undefined;
  if (!idea) return NextResponse.json({ ok: false, error: "missing idea" }, { status: 400 });

  try {
    let site = await generateSite({ idea });
    if (edit) site = await editSite(site, edit);
    if (premium) site = await regenerateImagesPremium(site, premium, 8);
    const skin = site.design?.personality ?? null;

    if (mode === "paid") {
      const ref = await chargeTest(50, email);
      const res = await recordPurchase({ site, selected: [], email, name, skin, paymentRef: ref, sandbox: false });
      if (!res.ok) throw new Error(res.error);
      return NextResponse.json({
        ok: true, mode, orderId: res.orderId, slug: res.publicSlug,
        url: res.publicSlug ? `/s/${res.publicSlug}` : null,
        heroUrl: heroUrlOf(site), imgCount: imageCount(site), ms: Date.now() - t0,
      });
    }

    const slug = await savePreviewSite(site, skin);
    return NextResponse.json({
      ok: true, mode, slug, url: `/s/${slug}`,
      heroUrl: heroUrlOf(site), imgCount: imageCount(site), ms: Date.now() - t0,
    });
  } catch (e) {
    // 200 with ok:false so the harness tallies failures gracefully instead of throwing.
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : String(e), ms: Date.now() - t0 },
      { status: 200 },
    );
  }
}
