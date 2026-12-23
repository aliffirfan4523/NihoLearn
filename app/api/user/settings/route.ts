import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { DAILY_AMOUNTS, readStudyWay } from "@/lib/settings";

/** Saves how many new letters or words a day the learner wants, or which way they study. */
export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const body = (await request.json().catch(() => null)) as { dailyVocabGoal?: unknown; studyWay?: unknown } | null;
  const studyWay = readStudyWay(body?.studyWay);
  if (body?.studyWay !== undefined) {
    if (!studyWay) return NextResponse.json({ data: null, error: "Pick steady, medium or hardcore." }, { status: 400 });
    await prisma.user.update({ where: { id: user.id }, data: { studyWay } });
    return NextResponse.json({ data: { studyWay }, error: null });
  }
  const dailyVocabGoal = DAILY_AMOUNTS.find((amount) => amount === body?.dailyVocabGoal);
  if (!dailyVocabGoal) return NextResponse.json({ data: null, error: "Pick 5, 10 or 15." }, { status: 400 });
  await prisma.user.update({ where: { id: user.id }, data: { dailyVocabGoal } });
  return NextResponse.json({ data: { dailyVocabGoal }, error: null });
}
