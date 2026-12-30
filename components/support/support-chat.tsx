"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircleQuestion, Send, X } from "lucide-react";
import { SUPPORT_STARTERS } from "@/lib/content/support-faq";

type Turn = { role: "user" | "assistant"; content: string };

const GREETING = "Hi! I can answer questions about Start50: prices, building your site, templates, hosting and your dashboard. What would you like to know?";

/**
 * The floating Help window. Answers come from the support library on the server. Replies are
 * shown as plain text (never as HTML), and the conversation lives only in this browser tab.
 */
export function SupportChat({ supportEmail }: { supportEmail: string }) {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [turns, busy, open]);

  async function ask(question: string) {
    const q = question.trim().slice(0, 600);
    if (!q || busy) return;
    const next: Turn[] = [...turns, { role: "user", content: q }];
    setTurns(next);
    setText("");
    setBusy(true);
    let answer = `Sorry, I couldn't reach the help service. Please try again, or email ${supportEmail}.`;
    try {
      const res = await fetch("/api/support/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-10) }),
      });
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean; answer?: string };
      if (out.ok && typeof out.answer === "string") answer = out.answer;
    } catch { /* keep the fallback */ }
    setTurns([...next, { role: "assistant", content: answer }]);
    setBusy(false);
  }

  return (
    <>
      {!open && (
        <button
          type="button" onClick={() => setOpen(true)} aria-label="Open help"
          className="fixed bottom-5 right-5 z-[90] inline-flex items-center gap-2 rounded-full bg-navy px-4 py-3 text-sm font-semibold text-white shadow-xl shadow-black/25 ring-1 ring-white/20 transition hover:brightness-110"
        >
          <MessageCircleQuestion className="size-5 text-gold" /> Help
        </button>
      )}
      {open && (
        <div role="dialog" aria-label="Start50 help" className="fixed bottom-5 right-5 z-[90] flex h-[min(560px,calc(100vh-40px))] w-[min(380px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/10">
          <div className="flex items-center justify-between bg-navy px-4 py-3 text-white">
            <div>
              <p className="text-sm font-bold">Start50 help</p>
              <p className="text-[11px] text-white/65">Automated answers. For a person: {supportEmail}</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close help" className="rounded-lg p-1.5 hover:bg-white/10"><X className="size-4" /></button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-neutral-50 p-4" aria-live="polite">
            <p className="max-w-[88%] whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 text-sm text-navy shadow-sm ring-1 ring-black/5">{GREETING}</p>
            {turns.length === 0 && (
              <div className="flex flex-wrap gap-1.5">
                {SUPPORT_STARTERS.map((s) => (
                  <button key={s} type="button" onClick={() => ask(s)} className="rounded-full border border-neutral-300 bg-white px-3 py-1 text-left text-xs font-medium text-neutral-700 hover:bg-neutral-100">{s}</button>
                ))}
              </div>
            )}
            {turns.map((t, i) => (
              <p key={i} className={t.role === "user"
                ? "ml-auto max-w-[88%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-navy px-3.5 py-2.5 text-sm text-white"
                : "max-w-[88%] whitespace-pre-wrap break-words rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 text-sm text-navy shadow-sm ring-1 ring-black/5"}>
                {t.content}
              </p>
            ))}
            {busy && <p className="max-w-[60%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 text-sm text-neutral-500 shadow-sm ring-1 ring-black/5">Typing…</p>}
            <div ref={end} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); void ask(text); }} className="flex items-center gap-2 border-t bg-white p-3">
            <input
              value={text} onChange={(e) => setText(e.target.value)} maxLength={600} placeholder="Type your question…" aria-label="Your question"
              className="h-10 min-w-0 flex-1 rounded-full border border-neutral-300 px-4 text-sm text-navy outline-none focus:border-navy"
            />
            <button type="submit" disabled={busy || !text.trim()} aria-label="Send" className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-gold text-navy disabled:opacity-40">
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
