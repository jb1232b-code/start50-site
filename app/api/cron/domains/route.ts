import { NextResponse } from "next/server";
import { runDomainJobs } from "@/lib/domains/runtime";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 120;

/**
 * Every two minutes (vercel.json): finish whatever domain steps are due, such as waiting for
 * DNS and the certificate, or retrying after a registrar hiccup. Only Vercel's scheduler,
 * which sends the shared secret, may call it.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return new NextResponse(null, { status: 404 });
  const ran = await runDomainJobs({ maxJobs: 25 });
  return NextResponse.json({ ok: true, ran });
}
