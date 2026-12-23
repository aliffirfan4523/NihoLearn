import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { cleanCode } from "@/lib/social/code";
import { askFriend, type Asked } from "@/lib/social/server";

const REFUSED: Record<Extract<Asked, { ok: false }>["reason"], [number, string]> = {
  unknown: [404, "No learner has that code. Check it with your friend."],
  self: [400, "That is your own code. Send it to a friend."],
  already: [409, "You are already friends."],
  waiting: [409, "You have already asked. Your friend has not answered yet."],
  full: [409, "One of the friend lists is full."],
};

/** Asks to be friends with the owner of a code. */
export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const body = (await request.json().catch(() => null)) as { code?: unknown } | null;
  const code = cleanCode(body?.code);
  const asked = code ? await askFriend(user.id, code) : ({ ok: false, reason: "unknown" } as const);
  if (!asked.ok) {
    const [status, error] = REFUSED[asked.reason];
    return NextResponse.json({ data: null, error }, { status });
  }
  return NextResponse.json({ data: { name: asked.name, friends: asked.friends }, error: null });
}
