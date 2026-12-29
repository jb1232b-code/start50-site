"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

/** Keeps the admin dashboard live: re-fetches the server-rendered page every few seconds. */
export function AutoRefresh({ seconds = 10 }: { seconds?: number }) {
  const router = useRouter();
  const [on, setOn] = useState(true);
  const [at, setAt] = useState<string>("");

  useEffect(() => {
    setAt(new Date().toLocaleTimeString());
    if (!on) return;
    const id = setInterval(() => {
      router.refresh();
      setAt(new Date().toLocaleTimeString());
    }, seconds * 1000);
    return () => clearInterval(id);
  }, [on, seconds, router]);

  return (
    <button
      type="button"
      onClick={() => setOn((v) => !v)}
      title={on ? "Click to pause live updates" : "Click to resume live updates"}
      style={{
        display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 12px", borderRadius: 999,
        border: "1px solid #1f2430", background: "#121725", color: "#e6e8ee", fontSize: 13, cursor: "pointer",
      }}
    >
      <span style={{ width: 8, height: 8, borderRadius: 999, background: on ? "#4ade80" : "#6b7280", boxShadow: on ? "0 0 8px #4ade80" : "none" }} />
      {on ? `Live · updated ${at}` : "Paused"}
    </button>
  );
}
