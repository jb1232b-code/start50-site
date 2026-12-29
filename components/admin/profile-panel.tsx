"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const field: React.CSSProperties = {
  width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #1f2430",
  background: "#0b0e14", color: "#e6e8ee", fontSize: 14, boxSizing: "border-box",
};
const button: React.CSSProperties = {
  padding: "10px 16px", borderRadius: 8, border: "none", background: "#e6e8ee", color: "#0b0e14",
  fontWeight: 600, fontSize: 14, cursor: "pointer",
};

/** Admin profile actions: change your own password, sign out. */
export function ProfilePanel() {
  const router = useRouter();
  const supabase = createClient();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setMsg(null);
    if (pw.length < 10) return setMsg({ ok: false, text: "Use at least 10 characters." });
    if (pw !== pw2) return setMsg({ ok: false, text: "The two passwords don't match." });
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setMsg({ ok: false, text: error.message });
    setPw(""); setPw2("");
    setMsg({ ok: true, text: "Password changed." });
  }

  async function signOut() {
    await supabase.auth.signOut();
    router.push("/login?next=/admin");
    router.refresh();
  }

  return (
    <div style={{ display: "grid", gap: 16, maxWidth: 440 }}>
      <form onSubmit={changePassword} style={{ background: "#121725", border: "1px solid #1f2430", borderRadius: 12, padding: 20, display: "grid", gap: 12 }}>
        <div style={{ fontWeight: 600 }}>Change password</div>
        <input type="password" autoComplete="new-password" placeholder="New password" value={pw} onChange={(e) => setPw(e.target.value)} style={field} />
        <input type="password" autoComplete="new-password" placeholder="Repeat new password" value={pw2} onChange={(e) => setPw2(e.target.value)} style={field} />
        {msg && <div style={{ fontSize: 13, color: msg.ok ? "#4ade80" : "#f87171" }}>{msg.text}</div>}
        <div><button type="submit" disabled={busy} style={{ ...button, opacity: busy ? 0.6 : 1 }}>{busy ? "Saving…" : "Save new password"}</button></div>
      </form>
      <div style={{ background: "#121725", border: "1px solid #1f2430", borderRadius: 12, padding: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontWeight: 600 }}>Session</div>
        <button type="button" onClick={signOut} style={{ ...button, background: "transparent", color: "#e6e8ee", border: "1px solid #1f2430" }}>Sign out</button>
      </div>
    </div>
  );
}
