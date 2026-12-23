import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { acceptFriend, removeFriend } from "@/lib/social/server";

type Context = { params: Promise<{ id: string }> };

const gone = () => NextResponse.json({ data: null, error: "That request is no longer there." }, { status: 404 });

/** Accepts a request. */
export async function PATCH(_request: NextRequest, { params }: Context) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  return (await acceptFriend(user.id, (await params).id)) ? NextResponse.json({ data: { accepted: true }, error: null }) : gone();
}

/** Declines or takes back a request, or removes a friend. */
export async function DELETE(_request: NextRequest, { params }: Context) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  return (await removeFriend(user.id, (await params).id)) ? NextResponse.json({ data: { removed: true }, error: null }) : gone();
}
