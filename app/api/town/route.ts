import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { cleanSave } from "@/lib/street/save";
import { putTownSave } from "@/lib/street/save-server";

/** Keeps the learner's money and friendships. Answers with the newest copy, which may come from another device. */
export async function PUT(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const save = cleanSave(await request.json().catch(() => null));
  if (!save) return NextResponse.json({ data: null, error: "This is not a town save." }, { status: 400 });
  try {
    const kept = await putTownSave(user.id, save);
    if (!kept) return NextResponse.json({ data: null, error: "This is kept in your browser for now." }, { status: 503 });
    return NextResponse.json({ data: kept, error: null });
  } catch (error) {
    console.error("Could not store the town save:", error);
    return NextResponse.json({ data: null, error: "This could not be saved. Please try again." }, { status: 500 });
  }
}
