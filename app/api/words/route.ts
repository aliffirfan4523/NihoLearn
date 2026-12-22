import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { typedReading } from "@/lib/practice/shiritori";

const LONGEST = 30;
const toKatakana = (kana: string) => kana.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

/** Looks a word up in every level by how it is said or written: ?say=さくら, sakura or 桜. */
export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const typed = request.nextUrl.searchParams.get("say")?.trim() ?? "";
  if (!typed || typed.length > LONGEST) return NextResponse.json({ data: [], error: null });

  try {
    const reading = typedReading(typed);
    const data = await prisma.vocabulary.findMany({
      where: { OR: [{ reading: { in: [reading, toKatakana(reading)] } }, { word: typed }] },
      select: { word: true, reading: true, meaning: true },
      take: 10,
    });
    return NextResponse.json({ data, error: null });
  } catch (error) {
    console.error("Could not look up a word:", error);
    return NextResponse.json({ data: null, error: "The word could not be checked. Please try again." }, { status: 500 });
  }
}
