import { BASIC_ROWS } from "@/lib/kana-groups";
import { prisma } from "@/lib/db";
import type { Ink, WrittenRow } from "@/lib/street/progress";

/** Which basic hiragana the learner has written from memory, with their latest handwriting. */
export async function getWrittenRows(userId: string): Promise<WrittenRow[]> {
  const [kana, learned, writings] = await Promise.all([
    prisma.kana.findMany({ where: { type: "hiragana", row: { in: BASIC_ROWS } } }),
    prisma.reviewItem.findMany({ where: { userId, kind: "kana", learnedAt: { not: null } }, select: { itemId: true } }),
    prisma.kanaWriting.findMany({ where: { userId }, select: { kanaId: true, strokes: true } }),
  ]);
  const learnedIds = new Set(learned.map((item) => item.itemId));
  const ink = new Map(writings.map((w) => [w.kanaId, w.strokes as Ink]));
  return BASIC_ROWS.map((row) => ({
    type: "hiragana",
    letters: kana
      .filter((k) => k.row === row)
      .map((k) => ({ character: k.character, written: learnedIds.has(k.id), strokes: ink.get(k.id) ?? null })),
  }));
}
