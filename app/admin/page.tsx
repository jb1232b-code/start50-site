import { notFound, redirect } from "next/navigation";
import { timingSafeEqual } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { AutoRefresh } from "@/components/admin/auto-refresh";
import type { GeneratedSite } from "@/lib/generator/site-schema";

/**
 * Owner's live admin dashboard — every built site (live + preview drafts) with a thumbnail,
 * its public link, and an image check (how many images, how many unique).
 *
 * Access: SIGN IN at /login with an account whose email is listed in START50_ADMIN_EMAILS
 * (comma-separated). A signed-out visitor is sent to the login page; a signed-in account
 * that is not on the list gets a 404. The load-test key (?key=) still works for scripts.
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

function adminEmails(): string[] {
  return (process.env.START50_ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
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

/** Hero thumbnail + how many images a site has and how many are unique (repeats = a defect). */
function imageStats(site: GeneratedSite): { hero?: string; total: number; unique: number; empty: number } {
  const urls: string[] = [];
  let hero: string | undefined;
  let empty = 0;
  for (const page of site.pages ?? []) {
    for (const s of page.sections ?? []) {
      const imgs =
        s.kind === "gallery" ? s.images
        : s.kind === "services" ? s.items.map((i) => i.image)
        : (s.kind === "hero" || s.kind === "pageHeader" || s.kind === "about") ? [s.image]
        : [];
      for (const img of imgs) {
        if (!img) continue;
        if (img.url) {
          urls.push(img.url);
          if (!hero && s.kind === "hero") hero = img.url;
        } else empty++;
      }
    }
  }
  return { hero: hero ?? urls[0], total: urls.length + empty, unique: new Set(urls).size, empty };
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ key?: string; show?: string }> }) {
  const { key, show } = await searchParams;

  let who = "";
  if (!keyOk(key)) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login?next=/admin");
    const email = (user.email ?? "").toLowerCase();
    if (!email || !adminEmails().includes(email)) notFound();
    who = email;
  }

  const admin = createAdminClient();
  let q = admin
    .from("sites")
    .select("id,business_name,skin,status,order_id,email,created_at,data")
    .order("created_at", { ascending: false })
    .limit(150);
  if (show === "live" || show === "preview") q = q.eq("status", show);
  const [sitesRes, libRes, liveRes, previewRes, hourRes] = await Promise.all([
    q,
    admin.from("image_assets").select("*", { count: "exact", head: true }),
    admin.from("sites").select("*", { count: "exact", head: true }).eq("status", "live"),
    admin.from("sites").select("*", { count: "exact", head: true }).eq("status", "preview"),
    admin.from("sites").select("*", { count: "exact", head: true }).gte("created_at", new Date(Date.now() - 3_600_000).toISOString()),
  ]);
  const rows = (sitesRes.data ?? []) as Row[];
  const live = liveRes.count ?? 0;
  const preview = previewRes.count ?? 0;

  const fmt = (iso: string) => {
    const d = new Date(iso);
    return `${d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })} ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;
  };
  const cell: React.CSSProperties = { padding: "8px 12px", borderBottom: "1px solid #1f2430", whiteSpace: "nowrap", verticalAlign: "middle" };
  const chip = (color: string): React.CSSProperties => ({
    display: "inline-block", padding: "2px 8px", borderRadius: 999, fontSize: 12, fontWeight: 600,
    background: color + "22", color, border: `1px solid ${color}55`,
  });
  const tab = (active: boolean): React.CSSProperties => ({
    padding: "6px 12px", borderRadius: 999, fontSize: 13, textDecoration: "none",
    border: "1px solid #1f2430", background: active ? "#e6e8ee" : "#121725", color: active ? "#0b0e14" : "#e6e8ee",
  });
  const keep = key ? `key=${encodeURIComponent(key)}&` : "";

  return (
    <main style={{ background: "#0b0e14", color: "#e6e8ee", minHeight: "100vh", fontFamily: "ui-sans-serif, system-ui", padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 4 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Start50 · Admin</h1>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {who && <span style={{ fontSize: 13, color: "#8a93a6" }}>Signed in as {who}</span>}
          <AutoRefresh seconds={10} />
        </div>
      </div>
      <p style={{ color: "#8a93a6", margin: "0 0 20px", fontSize: 14 }}>
        Every built site, newest first. Preview = unpaid draft, Live = paid and published. Updates by itself every 10 seconds.
      </p>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
        {[
          ["Total sites", (live + preview).toLocaleString(), "#8ab4ff"],
          ["Live (paid)", live.toLocaleString(), "#4ade80"],
          ["Preview (draft)", preview.toLocaleString(), "#fbbf24"],
          ["Built in the last hour", (hourRes.count ?? 0).toLocaleString(), "#a78bfa"],
          ["Image library", (libRes.count ?? 0).toLocaleString(), "#22d3ee"],
        ].map(([label, value, color]) => (
          <div key={label} style={{ background: "#121725", border: "1px solid #1f2430", borderRadius: 12, padding: "12px 16px", minWidth: 150 }}>
            <div style={{ fontSize: 12, color: "#8a93a6" }}>{label}</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: color as string }}>{value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <a href={`/admin?${keep}`} style={tab(!show || show === "all")}>All</a>
        <a href={`/admin?${keep}show=live`} style={tab(show === "live")}>Live</a>
        <a href={`/admin?${keep}show=preview`} style={tab(show === "preview")}>Preview</a>
        <span style={{ alignSelf: "center", fontSize: 12, color: "#8a93a6", marginLeft: 8 }}>Showing the newest {rows.length}</span>
      </div>

      <div style={{ overflowX: "auto", border: "1px solid #1f2430", borderRadius: 12 }}>
        <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 13 }}>
          <thead>
            <tr style={{ textAlign: "left", color: "#8a93a6", background: "#121725" }}>
              {["", "Business", "Status", "Open site", "Images", "Niche", "Look", "Guest email", "Order", "Created"].map((h) => (
                <th key={h} style={{ ...cell, fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const slug = r.data?.publicSlug;
              const st = imageStats(r.data);
              const repeats = st.total - st.empty - st.unique;
              const imgColor = repeats > 0 ? "#f87171" : st.empty > 0 ? "#fbbf24" : "#4ade80";
              return (
                <tr key={r.id}>
                  <td style={{ ...cell, padding: "6px 8px 6px 12px" }}>
                    {st.hero ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={st.hero} alt="" loading="lazy" width={96} height={54} style={{ width: 96, height: 54, objectFit: "cover", borderRadius: 6, display: "block", background: "#1f2430" }} />
                    ) : (
                      <div style={{ width: 96, height: 54, borderRadius: 6, background: "#1f2430" }} />
                    )}
                  </td>
                  <td style={{ ...cell, fontWeight: 600 }}>{r.business_name ?? "—"}</td>
                  <td style={cell}><span style={chip(r.status === "live" ? "#4ade80" : "#fbbf24")}>{r.status}</span></td>
                  <td style={cell}>
                    {slug ? <a href={`/s/${slug}`} target="_blank" rel="noreferrer" style={{ color: "#8ab4ff" }}>Open ↗</a> : "—"}
                  </td>
                  <td style={cell}>
                    <span style={chip(imgColor)}>
                      {st.total} images · {st.unique} unique{repeats > 0 ? ` · ${repeats} repeated` : ""}{st.empty > 0 ? ` · ${st.empty} missing` : ""}
                    </span>
                  </td>
                  <td style={{ ...cell, color: "#aab2c5" }}>{r.data?.niche?.subcategory ?? "—"}</td>
                  <td style={{ ...cell, color: "#aab2c5" }}>{r.skin ?? "—"}</td>
                  <td style={{ ...cell, color: "#aab2c5" }}>{r.email ?? "—"}</td>
                  <td style={{ ...cell, color: "#aab2c5" }}>{r.order_id ?? "—"}</td>
                  <td style={{ ...cell, color: "#8a93a6" }}>{fmt(r.created_at)}</td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr><td style={cell} colSpan={10}>No sites yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
