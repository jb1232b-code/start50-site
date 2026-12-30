import { NextResponse } from "next/server";
import { loadBuild, validBuildId } from "@/lib/generator/build-store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * "Is my build finished?" The builder page asks this when it has lost (or may have lost) the
 * request that was building the website: after a reload, or when a phone wakes up. The id is
 * the random one the page made when it started the build; a wrong or unknown id simply reads
 * as "not ready". A plain route, not a server action, so the page can ask while the build
 * request itself is still open (server actions from one page run one at a time).
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const headers = { "Cache-Control": "no-store" };
  if (!validBuildId(id)) return NextResponse.json({ state: "pending" }, { headers });
  const build = await loadBuild(id);
  if (!build) return NextResponse.json({ state: "pending" }, { headers });
  return NextResponse.json({ state: "ready", result: build }, { headers });
}
