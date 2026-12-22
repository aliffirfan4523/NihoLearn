import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { isAnswer, learnerClock, recordAnswers } from "@/lib/reviews/server";

const MAX_ANSWERS = 50;

/** Saves answers: { answers: IncomingAnswer[] }. Each clientId counts once. */
export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const body = (await request.json().catch(() => null)) as { answers?: unknown } | null;
  const answers = body?.answers;
  if (!Array.isArray(answers) || answers.length > MAX_ANSWERS) {
    return NextResponse.json({ data: null, error: `Send up to ${MAX_ANSWERS} answers.` }, { status: 400 });
  }

  try {
    // One bad answer must not cost the learner the good ones sent with it.
    const data = await recordAnswers(user.id, answers.filter(isAnswer), await learnerClock());
    return NextResponse.json({ data, error: null });
  } catch (error) {
    console.error("Could not save answers:", error);
    return NextResponse.json({ data: null, error: "Your answers could not be saved. They will be sent again." }, { status: 500 });
  }
}
