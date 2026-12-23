import { NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { readingsOf } from "@/lib/speech/reading";

/** The kana of what a learner's browser heard. Nothing is stored or logged. */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const body = (await request.json().catch(() => null)) as { texts?: unknown } | null;
  const texts = body?.texts;
  if (!Array.isArray(texts) || texts.length > 5 || !texts.every((text) => typeof text === "string" && text.length <= 100)) {
    return NextResponse.json({ error: "Send up to 5 short texts." }, { status: 400 });
  }
  return NextResponse.json({ readings: await readingsOf(texts) });
}
