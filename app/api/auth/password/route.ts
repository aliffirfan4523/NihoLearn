import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser, getSupabaseServer } from "@/lib/auth";
import { SHORTEST_PASSWORD } from "@/lib/settings";

export async function POST(request: NextRequest) {
  if (!(await getCurrentUser())) return unauthorized();
  const body = (await request.json().catch(() => null)) as { password?: unknown } | null;
  if (typeof body?.password !== "string" || body.password.length < SHORTEST_PASSWORD) {
    return NextResponse.json({ error: `Use ${SHORTEST_PASSWORD} characters or more.` }, { status: 400 });
  }
  const { error } = await (await getSupabaseServer()).auth.updateUser({ password: body.password });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
