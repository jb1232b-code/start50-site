import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Refreshes the Supabase session cookie, guards /portal, and blocks the
 *  dev-only /preview generation routes in production (they call the LLM on load,
 *  so they must never be publicly reachable). Allowed locally via ALLOW_PREVIEW_ROUTES=1. */
export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/preview")) {
    if (process.env.NODE_ENV === "production" && process.env.ALLOW_PREVIEW_ROUTES !== "1") {
      return new NextResponse(null, { status: 404 });
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const { data: { user } } = await supabase.auth.getUser();

  if (!user && request.nextUrl.pathname.startsWith("/portal")) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  // /admin is included so its session cookie is refreshed; the page itself decides access.
  matcher: ["/portal/:path*", "/preview/:path*", "/admin/:path*"],
};
