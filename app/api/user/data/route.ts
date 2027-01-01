import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser, getSupabaseServer } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { DELETE_WORD } from "@/lib/settings";
import { exportSocial } from "@/lib/social/server";
import { getTownSave } from "@/lib/street/save-server";
import { getTown25Save } from "@/lib/town25-save-server";

/** Everything stored about the learner, as a file. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const data = await prisma.user.findUnique({
    where: { id: user.id },
    include: {
      answers: true,
      reviewItems: true,
      kanaWritings: true,
      kanaProgress: true,
      vocabProgress: true,
      kanjiProgress: true,
      grammarProgress: true,
      studySessions: true,
      wordLists: { include: { words: true } },
      pushSubscriptions: { select: { hour: true, timeZone: true, createdAt: true } },
    },
  });
  return new NextResponse(JSON.stringify({ ...data, town: await getTownSave(user.id), newTown: (await getTown25Save(user.id))?.save, social: await exportSocial(user.id) }, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="niholearn-data.json"',
      "Cache-Control": "no-store",
    },
  });
}

/** Deletes the learner's row, which takes every answer, drawing and setting with it, then signs them out. */
export async function DELETE(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const body = (await request.json().catch(() => null)) as { confirm?: unknown } | null;
  if (body?.confirm !== DELETE_WORD) {
    return NextResponse.json({ data: null, error: `Type ${DELETE_WORD} to confirm.` }, { status: 400 });
  }
  await prisma.user.delete({ where: { id: user.id } });
  await (await getSupabaseServer()).auth.signOut();
  return NextResponse.json({ data: { deleted: true }, error: null });
}
