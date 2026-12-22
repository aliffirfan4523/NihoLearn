import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  // Only follow paths on this site, never a full address from the link.
  const requested = new URL(request.nextUrl.searchParams.get("next") ?? "/", request.nextUrl.origin);
  const next = requested.origin === request.nextUrl.origin ? requested : new URL("/", request.nextUrl.origin);

  if (code) {
    const response = NextResponse.redirect(next);

    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return response;
    }

    console.error("Auth callback session exchange error:", error);
  } else {
    console.warn("Auth callback requested without code parameter");
  }

  // A link from an email says where to go next. Google sign-in does not.
  const problem = request.nextUrl.searchParams.has("next") ? "link" : "oauth";
  return NextResponse.redirect(new URL(`/login?error=${problem}`, request.url));
}
