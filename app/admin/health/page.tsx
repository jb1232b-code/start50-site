import { requireAdmin } from "@/lib/admin/access";
import { runChecks } from "@/lib/ops/health";
import { sendTestAlert } from "./actions";

/** Admin: live status of everything a customer-facing failure could come from, and the alarm channel. */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function AdminHealthPage() {
  await requireAdmin("/admin/health");
  const checks = await runChecks();
  const pushUrl = process.env.ALERT_PUSH_URL ?? "";
  const topic = pushUrl.startsWith("https://ntfy.sh/") ? pushUrl.slice("https://ntfy.sh/".length) : "";
  const card = { background: "#121725", border: "1px solid #1f2430", borderRadius: 12, padding: 20, maxWidth: 720 } as const;
  return (
    <main style={{ background: "#0b0e14", color: "#e6e8ee", minHeight: "100vh", fontFamily: "ui-sans-serif, system-ui", padding: 24 }}>
      <a href="/admin" style={{ color: "#8ab4ff", fontSize: 13, textDecoration: "none" }}>← Back to sites</a>
      <h1 style={{ fontSize: 22, fontWeight: 700, margin: "12px 0 4px" }}>System health</h1>
      <p style={{ color: "#8a93a6", margin: "0 0 20px", fontSize: 14 }}>Checked just now. The same checks run by themselves every 10 minutes and alarm your phone if one fails.</p>
      <div style={card}>
        {checks.map((c) => (
          <div key={c.name} style={{ display: "flex", gap: 12, alignItems: "baseline", padding: "7px 0", borderBottom: "1px solid #1f2430", fontSize: 14 }}>
            <span style={{ width: 70, fontWeight: 700, color: c.ok ? "#4ade80" : "#f87171" }}>{c.ok ? "OK" : "FAILING"}</span>
            <span style={{ width: 230, fontWeight: 600 }}>{c.name}</span>
            <span style={{ flex: 1, color: "#aab2c5" }}>{c.detail}</span>
            <span style={{ color: "#6b7385", fontSize: 12 }}>{c.ms} ms</span>
          </div>
        ))}
      </div>
      <div style={{ ...card, marginTop: 16 }}>
        <div style={{ fontWeight: 600, marginBottom: 8 }}>Alarms on your phone</div>
        {topic ? (
          <>
            <p style={{ fontSize: 14, color: "#aab2c5", margin: "0 0 10px" }}>
              Install the free <strong style={{ color: "#e6e8ee" }}>ntfy</strong> app (iPhone or Android), tap “Subscribe to topic” and enter this topic exactly. No account is needed. Keep the topic private: anyone who knows it can read the alarms.
            </p>
            <code style={{ display: "block", background: "#0b0e14", border: "1px solid #1f2430", borderRadius: 8, padding: "10px 12px", fontSize: 14, wordBreak: "break-all" }}>{topic}</code>
          </>
        ) : (
          <p style={{ fontSize: 14, color: "#f87171", margin: 0 }}>{pushUrl ? "Alarms are sent to a custom address." : "Not set up: alarms are only written to the server log."}</p>
        )}
        <form action={sendTestAlert} style={{ marginTop: 14 }}>
          <button type="submit" style={{ background: "#8ab4ff", color: "#0b0e14", border: 0, borderRadius: 8, padding: "8px 14px", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>Send a test alarm</button>
        </form>
        <p style={{ fontSize: 12, color: "#8a93a6", marginTop: 12 }}>
          You are alarmed when: a check above fails, a page or action throws an error, an AI build fails, or the image generator refuses a photo (for example an empty wallet). For an outside check that also catches a full outage, point a free uptime monitor at <code>/api/health</code>.
        </p>
      </div>
    </main>
  );
}
