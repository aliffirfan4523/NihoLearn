import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { createList, MOST_LISTS, NAME_LENGTH, tidyName } from "@/lib/lists";

const refuse = (error: string, status: number) => NextResponse.json({ data: null, error }, { status });

/** Starts a word list: { name }. */
export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const name = tidyName(((await request.json().catch(() => null)) as { name?: unknown } | null)?.name);
  if (!name) return refuse(`Give the list a name of up to ${NAME_LENGTH} letters.`, 400);
  const list = await createList(user.id, name);
  return list ? NextResponse.json({ data: list, error: null }) : refuse(`You can keep ${MOST_LISTS} lists.`, 409);
}
