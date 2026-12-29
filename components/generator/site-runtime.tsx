"use client";

import { createContext, useContext, useRef, useState, type CSSProperties, type FormEvent, type MouseEvent, type ReactNode } from "react";

/* =========================================================================
   What a rendered site knows about where it is running.

   In the builder a site is a preview: links switch pages in memory and the
   contact form has nowhere to send. Published at /s/<slug> (or later on the
   customer's own domain) every page has its own address and the form
   delivers to the owner. The layouts do not care which: they ask here.
   ========================================================================= */

/** The navigate callback every layout already receives, plus the address prefix of a published site. */
export type Navigate = ((href: string) => void) & { base?: string };

/** The real address of an internal page ("/services" → "/s/my-site/services"). Unchanged in previews. */
export function siteHref(navigate: (href: string) => void, href: string): string {
  const base = (navigate as Navigate).base;
  if (base === undefined || !href.startsWith("/")) return href;
  return href === "/" ? base || "/" : base + href;
}

const SiteRuntime = createContext<{ slug?: string; page?: string }>({});
export const SiteRuntimeProvider = SiteRuntime.Provider;

type Status = { kind: "idle" | "sending" | "sent" | "error"; text?: string };

/**
 * The contact form of a site. Drop-in for <form>: the layouts keep their own fields and
 * button; this reads them in order (first field = name, second = email, textarea = message)
 * and sends the message to the site's owner.
 */
export function SiteForm({ className, style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  const { slug, page } = useContext(SiteRuntime);
  const ref = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function send() {
    const form = ref.current;
    if (!form || status.kind === "sending") return;
    const fields = [...form.querySelectorAll<HTMLInputElement>("input:not([name=website])")];
    const body = form.querySelector<HTMLTextAreaElement>("textarea");
    const name = fields[0]?.value.trim() ?? "", email = fields[1]?.value.trim() ?? "", message = body?.value.trim() ?? "";
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || message.length < 3) {
      return setStatus({ kind: "error", text: "Please add your name, a valid email and a message." });
    }
    if (!slug) return setStatus({ kind: "sent", text: "This is a preview. Once your site is live, messages sent here arrive in your dashboard." });
    setStatus({ kind: "sending" });
    try {
      const website = form.querySelector<HTMLInputElement>("input[name=website]")?.value ?? "";
      const res = await fetch("/api/site/message", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, page, name, email, message, website }),
      });
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !out.ok) return setStatus({ kind: "error", text: out.error ?? "Could not send your message. Please try again." });
      for (const f of fields) f.value = "";
      if (body) body.value = "";
      setStatus({ kind: "sent", text: "Thank you. Your message has been sent." });
    } catch {
      setStatus({ kind: "error", text: "Could not send your message. Please check your connection and try again." });
    }
  }

  const onSubmit = (e: FormEvent) => { e.preventDefault(); void send(); };
  // The layouts' buttons are plain buttons, so a click on any of them sends the form.
  const onClick = (e: MouseEvent) => { if ((e.target as HTMLElement).closest("button")) { e.preventDefault(); void send(); } };

  return (
    <form ref={ref} className={className} style={style} onSubmit={onSubmit} onClick={onClick} noValidate>
      {children}
      {/* Hidden from people; software that fills every field gives itself away here. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }} />
      {status.kind !== "idle" && (
        <p role="status" aria-live="polite" className="text-sm" style={{ color: "var(--s50-text)", opacity: status.kind === "sending" ? 0.6 : 0.9 }}>
          {status.kind === "sending" ? "Sending…" : status.text}
        </p>
      )}
    </form>
  );
}
