import "server-only";

/**
 * Push an alarm to the operator's phone. Delivery is a plain HTTP POST to ALERT_PUSH_URL
 * (an ntfy topic address: the body is the message, the Title header its heading). When the
 * variable is not set, alarms are only written to the server log.
 *
 * Alarms must never break or slow the request that raised them: short timeout, errors
 * swallowed, and each kind is sent at most once per 15 minutes per server instance.
 */
const lastSent = new Map<string, number>();
const QUIET_MS = 15 * 60_000;

export function alertsConfigured(): boolean {
  return !!process.env.ALERT_PUSH_URL;
}

export async function sendAlert(kind: string, title: string, detail: string, opts: { force?: boolean } = {}): Promise<boolean> {
  console.error(`[alert] ${kind}: ${title} — ${detail.slice(0, 300)}`);
  const url = process.env.ALERT_PUSH_URL;
  if (!url) return false;
  const now = Date.now();
  if (!opts.force && now - (lastSent.get(kind) ?? 0) < QUIET_MS) return false;
  lastSent.set(kind, now);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { Title: title.slice(0, 120), Priority: "high", Tags: "warning" },
      body: detail.slice(0, 500),
      signal: AbortSignal.timeout(4000),
    });
    return res.ok;
  } catch {
    return false;
  }
}
