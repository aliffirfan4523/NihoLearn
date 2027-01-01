import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SAVED_COOKIE } from "@/lib/saved";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const PUBLIC_PATHS = ["/", "/login", "/signup", "/terms", "/privacy", "/sources", "/whats-new", "/suggest", "/u", "/api/auth", "/api/reminders/send", "/api/suggest"];

// ─── MAINTENANCE MODE ────────────────────────────────────────────────────────
// HOW TO USE:
//   • true  = maintenance ON  → every visitor sees /maintenance, no exceptions
//   • false = maintenance OFF → app works normally
// Just flip this one value, commit, and redeploy. That's it.
const MAINTENANCE_MODE = false;

/**
 * True when a change is asked for by a page on another site. Browsers name the page a request
 * comes from, so one of ours is always let through, and so is a caller that is not a browser.
 */
function fromElsewhere(request: NextRequest) {
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return false;
  const origin = request.headers.get("origin");
  // The address asked for, which a server standing in front of this one passes on separately.
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  return origin !== null && URL.parse(origin)?.host !== host;
}

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Maintenance gate: block everything except the maintenance page itself.
  if (MAINTENANCE_MODE && pathname !== "/maintenance") {
    return NextResponse.rewrite(new URL("/maintenance", request.url));
  }

  if (pathname.startsWith("/api/") && fromElsewhere(request)) {
    return NextResponse.json({ data: null, error: "Send this from NihoLearn." }, { status: 403 });
  }

  // Rebuilt after a token refresh, so the page sees the new cookies too.
  const next = () => {
    const headers = new Headers(request.headers);
    headers.set("x-pathname", pathname);
    return NextResponse.next({ request: { headers } });
  };
  let response = next();

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = next();
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // Refreshes the session when needed. This only decides where to send people:
  // every page and API route checks the user again in lib/auth.ts.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);

  const redirectTo = (url: URL) => {
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  if (signedIn && (pathname === "/login" || pathname === "/signup")) {
    return redirectTo(new URL("/", request.url));
  }
  if (signedIn && pathname.startsWith("/api/") && !["GET", "HEAD"].includes(request.method)) {
    // Arrives with the answer, so after the change is made. Pages loaded ahead are then out of date.
    response.cookies.set(SAVED_COOKIE, String(Date.now()), { path: "/", sameSite: "lax" });
  }
  if (signedIn || isPublicPath(pathname)) return response;

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ data: null, error: "Please sign in." }, { status: 401 });
  }
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", pathname);
  return redirectTo(loginUrl);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|offline.html|models/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mp3)$).*)",
  ],
};
