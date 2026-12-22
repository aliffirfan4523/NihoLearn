import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import type { ProgressStatus } from "@/types";

const statuses: ProgressStatus[] = ["unlearned", "reviewing", "mastered"];

// Updates the signed-in learner's own progress. The kana themselves are shared
// by everyone and are only ever changed by `npm run db:seed`.
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const { id } = await params;
    const { status, ...other } = (await request.json()) as { status?: ProgressStatus };
    if (!status || !statuses.includes(status) || Object.keys(other).length > 0) {
      return NextResponse.json({ data: null, error: "Only a valid status can be saved." }, { status: 400 });
    }

    const masteredAt = status === "mastered" ? new Date() : null;
    const data = await prisma.kanaProgress.upsert({
      where: { userId_kanaId: { userId: user.id, kanaId: id } },
      update: { status, masteredAt },
      create: { userId: user.id, kanaId: id, status, masteredAt },
    });
    return NextResponse.json({ data, error: null });
  } catch {
    return NextResponse.json({ data: null, error: "Your progress could not be saved." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const { id } = await params;
    await prisma.kanaProgress.deleteMany({ where: { userId: user.id, kanaId: id } });
    return NextResponse.json({ data: null, error: null });
  } catch {
    return NextResponse.json({ data: null, error: "Your progress could not be cleared." }, { status: 500 });
  }
}
