import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { LEVELS, type Level } from "@/lib/level";
import { clearLevel, saveLevelTest } from "@/lib/level-server";
import type { TestAnswer } from "@/lib/level-test";

const isAnswer = (value: unknown): value is TestAnswer => {
  const a = value as Partial<TestAnswer> | null;
  return !!a && (a.kind === "kana" || a.kind === "word" || a.kind === "kanji") && typeof a.itemId === "string" && a.itemId.length <= 100 && typeof a.correct === "boolean";
};

/** A finished test: { level, answers }. { level: null } goes back to the start. */
export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const body = (await request.json().catch(() => null)) as { level?: unknown; answers?: unknown } | null;
  if (body?.level === null) {
    await clearLevel(user.id);
    return NextResponse.json({ data: { cleared: true }, error: null });
  }
  const level = LEVELS.find((l) => l === body?.level) as Level | undefined;
  const answers = body?.answers;
  const result = level && Array.isArray(answers) && answers.length <= 40 && answers.every(isAnswer)
    ? await saveLevelTest(user, level, answers)
    : null;
  if (!result) return NextResponse.json({ data: null, error: "That was not a whole test." }, { status: 400 });
  return NextResponse.json({ data: result, error: null });
}
