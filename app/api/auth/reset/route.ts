import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/auth";

/** Emails a link for choosing a new password. The answer is the same whether or not the account exists. */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { email?: unknown } | null;
  if (typeof body?.email !== "string" || !body.email.includes("@")) {
    return NextResponse.json({ error: "Enter your email address." }, { status: 400 });
  }
  const supabase = await getSupabaseServer();
  const { error } = await supabase.auth.resetPasswordForEmail(body.email, {
    redirectTo: `${request.nextUrl.origin}/api/auth/callback?next=/settings/password`,
  });
  if (error) {
    console.error("Password reset email failed:", error);
    const tooMany = error.status === 429;
    return NextResponse.json({ error: tooMany ? "Too many emails were sent. Try again in an hour." : "The email could not be sent. Try again later." }, { status: tooMany ? 429 : 502 });
  }
  return NextResponse.json({ ok: true });
}
