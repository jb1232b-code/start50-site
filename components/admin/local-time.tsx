"use client";

import { useEffect, useState } from "react";

/** Shows a timestamp in the VIEWER's timezone (the server only knows UTC). */
export function LocalTime({ iso }: { iso: string }) {
  const [text, setText] = useState("");
  useEffect(() => {
    const d = new Date(iso);
    setText(
      `${d.toLocaleDateString(undefined, { day: "2-digit", month: "short" })} ` +
      d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    );
  }, [iso]);
  return <span title={iso}>{text || "…"}</span>;
}
