import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getUserRecords } from "@/lib/db/records";
import { getSiteAccess } from "@/lib/portal/entitlements";
import { answerSupport, type ChatTurn } from "@/lib/support/answer";
import { takeUsage } from "@/lib/ops/limits";
import { putJson, stampName } from "@/lib/db/private-store";
import { site } from "@/lib/site";
import { SITE_ORIGIN } from "@/lib/site-origin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_TURNS = 10;
const MAX_CHARS = 600;
const day = (iso: string) => iso.slice(0, 10);

/** True when the request comes from our own pages, not from another website's script. */
function sameSite(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const host = new URL(origin).host;
    return host === new URL(request.url).host || host === new URL(SITE_ORIGIN).host;
  } catch {
    return false;
  }
}

/**
 * A short plain-text summary of the signed-in customer's own account. Read with their own
 * session, so the database itself returns only their rows. Nothing here identifies anyone else.
 */
async function accountFacts(): Promise<string | undefined> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return undefined;
  const { orders, sites } = await getUserRecords();
  const live = sites.filter((s) => s.status === "live").slice(0, 5);
  const lines: string[] = [`Signed in. Websites: ${live.length}. Orders: ${orders.filter((o) => !o.feature || o.state === "paid").length}.`];
  for (const s of live) {
    const a = await getSiteAccess(s);
    const slug = (s.data as { publicSlug?: string }).publicSlug;
    const hosting = a.hosting.state === "offline" ? `offline since ${day(a.hosting.offlineOn)} because hosting was not renewed`
      : a.hosting.state === "grace" ? `renewal was due ${day(a.hosting.paidThrough)}; goes offline on ${day(a.hosting.offlineOn)} unless renewed`
      : `hosting paid until ${day(a.hosting.paidThrough)}`;
    lines.push(`- Website "${(s.business_name ?? "Website").slice(0, 60)}": address ${SITE_ORIGIN}/s/${slug}; ${hosting}; pages ${s.data.pages?.length ?? 0} of ${a.maxPages} allowed; extra AI edits left ${a.editCredits.left}; premium photo upgrades ready ${a.premiumRuns.left}.`);
  }
  if (!live.length) lines.push("This customer has no live website yet.");
  return lines.join("\n");
}

export async function POST(request: Request) {
  if (!sameSite(request)) return NextResponse.json({ ok: false, error: "Not allowed." }, { status: 403 });

  let body: { messages?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ ok: false, error: "Bad request." }, { status: 400 }); }
  const raw = Array.isArray(body.messages) ? body.messages.slice(-MAX_TURNS) : [];
  const turns: ChatTurn[] = [];
  for (const m of raw as { role?: unknown; content?: unknown }[]) {
    if ((m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") continue;
    const content = m.content.trim().slice(0, MAX_CHARS);
    if (content) turns.push({ role: m.role, content });
  }
  while (turns.length && turns[0].role !== "user") turns.shift(); // a conversation starts with the visitor
  if (!turns.length || turns[turns.length - 1].role !== "user") {
    return NextResponse.json({ ok: false, error: "Type a question first." }, { status: 400 });
  }

  const ticket = await takeUsage("support");
  if (!ticket.ok) {
    return NextResponse.json({ ok: true, answer: `You've reached today's limit for help questions. Please email ${site.contactEmail} and a person will help you.` });
  }

  const facts = await accountFacts().catch(() => undefined);
  const reply = await answerSupport(turns, facts);
  if (reply.unsure) {
    // Keep what the library could not answer, so it can be improved. The question only: no name, email or address.
    void putJson(`support/unanswered/${new Date().toISOString().slice(0, 10)}/${stampName()}.json`, {
      at: new Date().toISOString(), question: turns[turns.length - 1].content.slice(0, 300), signedIn: !!facts,
    }).catch(() => {});
  }
  return NextResponse.json({ ok: true, answer: reply.answer });
}
