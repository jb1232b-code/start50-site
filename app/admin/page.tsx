import { notFound } from "next/navigation";
import { timingSafeEqual } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import type { GeneratedSite } from "@/lib/generator/site-schema";

/**
 * GUARDED read-only admin dashboard — lists every built site (live + preview drafts) with its
 * public link, so the owner can watch results (e.g. a 50-customer load test) in one place.
 * Requires ?key=<START50_TEST_KEY>; a wrong/absent key is a 404. Not linked anywhere public.
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function keyOk(provided?: string): boolean {
  const expected = process.env.START50_TEST_KEY;
  if (!expected || !provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

type Row = {
  id: string;
  business_name: string | null;
  skin: string | null;
  status: string;
  order_id: string | null;
  email: string | null;
  created_at: string;
  data: GeneratedSite & { publicSlug?: string };
};

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  const { key } = await searchParams;
  if (!keyOk(key)) notFound();

  const admin = createAdminClient();
  const [sitesRes, libRes] = await Promise.all([
    admin
      .from("sites")
      .select("id,business_name,skin,status,order_id,email,created_at,data")
      .order("created_at", { ascending: false })
      .limit(400),
    admin.from("image_assets").select("*", { count: "exact", head: true }),
  ]);
  const rows = (sitesRes.data ?? []) as Row[];
  const libCount = libRes.count ?? 0;

  const hourAgo = Date.now() - 3_600_000;
  const live = rows.filter((r) => r.status === "live").length;
  const preview = rows.filter((r) => r.status === "preview").length;
  const lastHour = rows.filter((r) => new Date(r.created_at).getTime() > hourAgo).length;

  const fmt = (iso: string) => {
    const d = new Date(iso);
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;
  };
  const cell: React.CSSProperties = { padding: "8px 12px", borderBottom: "1px solid #1f2430", whiteSpace: "nowrap" };
  const chip = (label: string, color: string): React.CSSProperties => ({
    display: "inline-block", padding: "2px 8px", borderRadius: 999, fontSize: 12, fontWeight: 600,
    background: color + "22", color, border: `1px solid ${color}55`,
  });

  return (
    <main style={{ background: "#0b0e14", color: "#e6e8ee", minHeight: "100vh", fontFamily: "ui-sans-serif, system-ui", padding: 24 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, margin: "0 0 4px" }}>Start50 · Admin</h1>
      <p style={{ color: "#8a93a6", margin: "0 0 20px", fontSize: 14 }}>
        All built sites, newest first. Preview = unpaid draft, Live = paid &amp; published.
      </p>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 20 }}>
        {[
          ["Total sites", String(rows.length), "#8ab4ff"],
          ["Live (paid)", String(live), "#4ade80"],
          ["Preview (draft)", String(preview), "#fbbf24"],
          ["Last hour", String(lastHour), "#a78bfa"],
          ["Image library", libCount.toLocaleString(), "#22d3ee"],
        ].map(([label, value, color]) => (
          <div key={label} style={{ background: "#121725", border: "1px solid #1f2430", borderRadius: 12, padding: "12px 16px", minWidth: 130 }}>
            <div style={{ fontSize: 12, color: "#8a93a6" }}>{label}</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: color as string }}>{value}</div>
          </div>
        ))}
      </div>

      <div style={{ overflowX: "auto", border: "1px solid #1f2430", borderRadius: 12 }}>
        <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 13 }}>
          <thead>
            <tr style={{ textAlign: "left", color: "#8a93a6", background: "#121725" }}>
              {["Business", "Status", "Link", "Skin", "Guest email", "Order", "Created"].map((h) => (
                <th key={h} style={{ ...cell, fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const slug = r.data?.publicSlug;
              return (
                <tr key={r.id}>
                  <td style={cell}>{r.business_name ?? "—"}</td>
                  <td style={cell}>
                    <span style={chip(r.status, r.status === "live" ? "#4ade80" : "#fbbf24")}>{r.status}</span>
                  </td>
                  <td style={cell}>
                    {slug ? (
                      <a href={`/s/${slug}`} target="_blank" rel="noreferrer" style={{ color: "#8ab4ff" }}>/s/{slug}</a>
                    ) : "—"}
                  </td>
                  <td style={cell}>{r.skin ?? "—"}</td>
                  <td style={cell}>{r.email ?? "—"}</td>
                  <td style={cell}>{r.order_id ?? "—"}</td>
                  <td style={{ ...cell, color: "#8a93a6" }}>{fmt(r.created_at)}</td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr><td style={cell} colSpan={7}>No sites yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
