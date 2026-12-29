import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { addMessage } from "@/lib/db/messages";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

/**
 * A visitor's message from the contact form of a customer's website. Stored for the site's
 * owner, who reads it in their dashboard. Only live (paid) websites accept messages.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ ok: false, error: "Bad request." }, { status: 400 }); }

  // A hidden field people never see or fill; software that fills every field does.
  if (clean(body.website, 200)) return NextResponse.json({ ok: true });

  const slug = clean(body.slug, 80);
  const name = clean(body.name, 80);
  const email = clean(body.email, 160);
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 4000) : "";
  if (!slug || !name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || message.length < 3) {
    return NextResponse.json({ ok: false, error: "Please add your name, a valid email and a message." }, { status: 400 });
  }

  const { data: site } = await createAdminClient().from("sites").select("id")
    .eq("data->>publicSlug", slug).eq("status", "live").limit(1).maybeSingle();
  if (!site) return NextResponse.json({ ok: false, error: "This form is not active yet." }, { status: 404 });

  try {
    const stored = await addMessage(site.id as string, { name, email, message, page: clean(body.page, 120) || undefined });
    if (!stored) return NextResponse.json({ ok: false, error: "Too many messages right now. Please try again later." }, { status: 429 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Could not send your message. Please try again." }, { status: 500 });
  }
}
