import { NextResponse } from "next/server";
import { databaseUp } from "@/lib/ops/health";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** For an outside uptime monitor: 200 when the app and its database answer, 503 when not. */
export async function GET() {
  const ok = await databaseUp().catch(() => false);
  return NextResponse.json({ ok }, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
