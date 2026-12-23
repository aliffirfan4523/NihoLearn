import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { newCode } from "@/lib/social/code";
import { setSharing } from "@/lib/social/server";

/** Turns the public link on or off, or swaps the code for a new one, which ends the old link. */
export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const body = (await request.json().catch(() => null)) as { isPublic?: unknown; newCode?: unknown } | null;
  const change = typeof body?.isPublic === "boolean" ? { isPublic: body.isPublic } : body?.newCode === true ? { code: newCode() } : null;
  if (!change) return NextResponse.json({ data: null, error: "Nothing to change." }, { status: 400 });
  const { code, isPublic } = await setSharing(user.id, change);
  return NextResponse.json({ data: { code, isPublic }, error: null });
}
