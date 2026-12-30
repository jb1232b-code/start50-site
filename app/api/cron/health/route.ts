import { NextResponse } from "next/server";
import { runChecks } from "@/lib/ops/health";
import { sendAlert } from "@/lib/ops/alert";
import { pruneBuilds } from "@/lib/generator/build-store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Runs every 10 minutes (vercel.json). Checks every dependency and sends a phone alarm
 * for each one that fails. Vercel calls it with "Authorization: Bearer <CRON_SECRET>";
 * anyone else gets a 404.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return new NextResponse(null, { status: 404 });
  // ?test=1 sends one test alarm, to prove the phone channel works end to end.
  if (new URL(request.url).searchParams.get("test") === "1") {
    const delivered = await sendAlert("test", "Website alert: test", "Test alarm. The alarm channel works.", { force: true });
    return NextResponse.json({ test: true, delivered });
  }
  await pruneBuilds(); // finished previews are kept for a day, for pages that lost their build request
  const checks = await runChecks();
  const failed = checks.filter((c) => !c.ok && c.name !== "Phone alarms");
  for (const c of failed) await sendAlert(`health:${c.name}`, `Website alert: ${c.name} is failing`, c.detail);
  return NextResponse.json({ ok: failed.length === 0, checks });
}
