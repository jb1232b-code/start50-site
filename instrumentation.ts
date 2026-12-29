/**
 * Next.js calls onRequestError for every error thrown while serving a request (a page that
 * fails to render, a route handler or server action that throws). Each one becomes a phone
 * alarm, at most one per route every 15 minutes. "Not found" and redirects are not errors.
 */
export async function onRequestError(
  err: unknown,
  request: { path: string; method: string },
  context: { routePath?: string; routeType?: string },
) {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const e = err as { message?: string; digest?: string };
  if (typeof e?.digest === "string" && /NEXT_(NOT_FOUND|REDIRECT|HTTP_ERROR)/.test(e.digest)) return;
  const { sendAlert } = await import("@/lib/ops/alert");
  const route = context.routePath ?? request.path.split("?")[0];
  await sendAlert(`error:${route}`, "Website alert: a page or action failed", `${request.method} ${route} — ${(e?.message ?? "unknown error").slice(0, 200)}`);
}
