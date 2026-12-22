import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { addToReviews } from "@/lib/reviews/server";

/** Saves a letter or word for review: { kind: "kana" | "word", itemId }. Safe to send twice. */
export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const body = (await request.json().catch(() => null)) as { kind?: unknown; itemId?: unknown } | null;
  const { kind, itemId } = body ?? {};
  if ((kind !== "kana" && kind !== "word") || typeof itemId !== "string" || !itemId || itemId.length > 100) {
    return NextResponse.json({ data: null, error: "Send a kind and an itemId." }, { status: 400 });
  }

  try {
    const data = await addToReviews(user.id, { kind, itemId });
    if (!data) return NextResponse.json({ data: null, error: "There is no such item." }, { status: 404 });
    return NextResponse.json({ data, error: null });
  } catch (error) {
    console.error("Could not add to reviews:", error);
    return NextResponse.json({ data: null, error: "This could not be saved. Please try again." }, { status: 500 });
  }
}
