import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function POST(request: NextRequest) {
  try {
    const cookiesToSetArray: { name: string; value: string; options: any }[] = [];

    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSetArray.push(...cookiesToSet);
        },
      },
    });

    // From Google's own button: the credential is checked by Supabase and nobody leaves the site.
    // Only JSON, which another site cannot send here without being allowed to.
    const body = request.headers.get("content-type")?.startsWith("application/json")
      ? ((await request.json().catch(() => null)) as { credential?: unknown; nonce?: unknown } | null)
      : null;
    if (body?.credential !== undefined) {
      if (typeof body.credential !== "string" || typeof body.nonce !== "string") {
        return NextResponse.json({ error: "Google sign-in failed." }, { status: 400 });
      }
      const { error } = await supabase.auth.signInWithIdToken({ provider: "google", token: body.credential, nonce: body.nonce });
      if (error) {
        console.error("Google credential sign-in error:", error);
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      const response = NextResponse.json({ signedIn: true });
      cookiesToSetArray.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      return response;
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${request.nextUrl.origin}/api/auth/callback`,
      },
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    const response = NextResponse.json({ url: data.url });
    cookiesToSetArray.forEach(({ name, value, options }) => {
      response.cookies.set(name, value, options);
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Google sign-in failed." }, { status: 500 });
  }
}
