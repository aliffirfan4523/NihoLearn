import { NextResponse } from "next/server";
import { ankiFile } from "@/lib/anki";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { findWords } from "@/lib/reviews/server";

const readings = (list: string | null) => {
  try { return (JSON.parse(list ?? "[]") as string[]).join("、"); } catch { return ""; }
};

/** The words and kanji in the learner's reviews, as a file for Anki. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const items = await prisma.reviewItem.findMany({
    where: { userId: user.id, kind: { in: ["word", "kanji"] } },
    select: { kind: true, itemId: true },
    orderBy: [{ createdAt: "asc" }, { itemId: "asc" }],
  });
  const [words, kanji] = await Promise.all([
    findWords(items.filter((i) => i.kind === "word").map((i) => i.itemId)),
    prisma.kanji.findMany({ where: { character: { in: items.filter((i) => i.kind === "kanji").map((i) => i.itemId) } } }),
  ]);
  const cards = items.flatMap(({ kind, itemId }) => {
    if (kind === "word") return words.get(itemId) ?? [];
    const found = kanji.find((k) => k.character === itemId);
    return found ? { text: itemId, reading: [readings(found.kunyomi), readings(found.onyomi)].filter(Boolean).join("、"), meaning: found.meaning } : [];
  });
  return new NextResponse(ankiFile(cards), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": 'attachment; filename="niholearn-words.txt"',
      "Cache-Control": "no-store",
    },
  });
}
