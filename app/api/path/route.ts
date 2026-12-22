import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { markPassed, markPattern } from "@/lib/path/server";
import { getStage } from "@/lib/path/stages";

/** Notes a finished lesson or a passed check: { stage, part: "check" | "combined" | pattern id }. Safe to send twice. */
export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const body = (await request.json().catch(() => null)) as { stage?: unknown; part?: unknown } | null;
  const stage = typeof body?.stage === "number" ? getStage(body.stage) : undefined;
  const part = body?.part;
  const known = part === "check" || (part === "combined" && stage?.letters?.combined) || (typeof part === "string" && stage?.patterns.includes(part));
  if (!stage || !known) {
    return NextResponse.json({ data: null, error: "There is no such lesson." }, { status: 400 });
  }

  try {
    if (part === "check" || part === "combined") await markPassed(user.id, stage, part);
    else await markPattern(user.id, part as string);
    return NextResponse.json({ data: { saved: true }, error: null });
  } catch (error) {
    console.error("Could not save path progress:", error);
    return NextResponse.json({ data: null, error: "This could not be saved. Please try again." }, { status: 500 });
  }
}
