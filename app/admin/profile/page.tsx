import { adminEmails, requireAdmin } from "@/lib/admin/access";
import { ProfilePanel } from "@/components/admin/profile-panel";

/** Admin profile — the starting point for admin account features (more to come after launch). */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function AdminProfilePage() {
  const email = await requireAdmin("/admin/profile");
  const admins = adminEmails();
  return (
    <main style={{ background: "#0b0e14", color: "#e6e8ee", minHeight: "100vh", fontFamily: "ui-sans-serif, system-ui", padding: 24 }}>
      <a href="/admin" style={{ color: "#8ab4ff", fontSize: 13, textDecoration: "none" }}>← Back to sites</a>
      <h1 style={{ fontSize: 22, fontWeight: 700, margin: "12px 0 4px" }}>Admin profile</h1>
      <p style={{ color: "#8a93a6", margin: "0 0 20px", fontSize: 14 }}>Signed in as <strong style={{ color: "#e6e8ee" }}>{email}</strong></p>
      <ProfilePanel />
      <div style={{ marginTop: 16, maxWidth: 440, background: "#121725", border: "1px solid #1f2430", borderRadius: 12, padding: 20 }}>
        <div style={{ fontWeight: 600, marginBottom: 8 }}>Admins ({admins.length})</div>
        {admins.map((a) => <div key={a} style={{ fontSize: 14, color: "#aab2c5", padding: "2px 0" }}>{a}</div>)}
        <div style={{ fontSize: 12, color: "#8a93a6", marginTop: 10 }}>The list is the START50_ADMIN_EMAILS setting. Each admin also needs an account with that email.</div>
      </div>
    </main>
  );
}
