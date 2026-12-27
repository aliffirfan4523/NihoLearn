import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { meaningsOf } from "@/lib/read/meanings";
import { splitText, TEXT_LENGTH, tidyText } from "@/lib/read/read";

/** Splits { text } into words with readings and meanings. The text is not saved. */
export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const text = tidyText(((await request.json().catch(() => null)) as { text?: unknown } | null)?.text);
  if (!text) return NextResponse.json({ data: null, error: `Paste some Japanese, up to ${TEXT_LENGTH} characters.` }, { status: 400 });
  const lines = await splitText(text);
  const bases = [...new Set(lines.flat().flatMap((piece) => piece.base ?? []))];
  return NextResponse.json({ data: { lines, meanings: await meaningsOf(bases) }, error: null });
}
