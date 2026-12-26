import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { addWord, MOST_WORDS, removeWord } from "@/lib/lists";

const refuse = (error: string, status: number) => NextResponse.json({ data: null, error }, { status });
const wordIn = async (request: NextRequest) => {
  const wordId = ((await request.json().catch(() => null)) as { wordId?: unknown } | null)?.wordId;
  return typeof wordId === "string" && wordId && wordId.length <= 100 ? wordId : null;
};

/** Puts a word on the list: { wordId }. Safe to send twice. */
export async function POST(request: NextRequest, { params }: RouteContext<"/api/lists/[id]/words">) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const wordId = await wordIn(request);
  if (!wordId) return refuse("Send a wordId.", 400);
  const outcome = await addWord(user.id, (await params).id, wordId);
  if (outcome === "missing") return refuse("There is no such list or word.", 404);
  if (outcome === "full") return refuse(`A list holds ${MOST_WORDS} words.`, 409);
  return NextResponse.json({ data: { added: true }, error: null });
}

/** Takes a word off the list: { wordId }. */
export async function DELETE(request: NextRequest, { params }: RouteContext<"/api/lists/[id]/words">) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const wordId = await wordIn(request);
  if (!wordId) return refuse("Send a wordId.", 400);
  await removeWord(user.id, (await params).id, wordId);
  return NextResponse.json({ data: { removed: true }, error: null });
}
