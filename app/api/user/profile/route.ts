import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { cleanName, isPicture, LONGEST_NAME, pictureToStore } from "@/lib/profile/pictures";

/** Saves the learner's name and picture. */
export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const body = (await request.json().catch(() => null)) as { name?: unknown; picture?: unknown } | null;
  const name = cleanName(body?.name);
  if (!name) return NextResponse.json({ data: null, error: `Use a name of 1 to ${LONGEST_NAME} letters.` }, { status: 400 });
  if (!isPicture(body?.picture)) return NextResponse.json({ data: null, error: "Pick one of the pictures." }, { status: 400 });
  await prisma.user.update({ where: { id: user.id }, data: { name, avatarUrl: pictureToStore(body.picture) } });
  return NextResponse.json({ data: { name, picture: body.picture }, error: null });
}
