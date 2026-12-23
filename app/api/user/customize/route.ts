import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { readPurpose, readStudyWay } from "@/lib/settings";

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return unauthorized();
    }

    const body = (await request.json()) as Record<string, unknown>;
    const count = (value: unknown) => (Number.isInteger(value) && (value as number) > 0 ? (value as number) : undefined);

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        // Anything left out keeps its value.
        knowsKana: typeof body.knowsKana === "boolean" ? body.knowsKana : undefined,
        dailyVocabGoal: count(body.dailyVocabGoal),
        dailyGrammarGoal: count(body.dailyGrammarGoal),
        japaneseLevel: typeof body.japaneseLevel === "string" ? body.japaneseLevel.slice(0, 40) : undefined,
        studyWay: readStudyWay(body.studyWay) ?? undefined,
        purpose: readPurpose(body.purpose) ?? undefined,
        profileCompleted: true, // mark completed
      },
    });

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        profileCompleted: updatedUser.profileCompleted,
      },
    });
  } catch (error: any) {
    console.error("Failed to customize user account:", error);
    return NextResponse.json({ error: "Failed to customize profile." }, { status: 500 });
  }
}
