import { prisma } from "@/lib/db";
import { getTimezoneOffset } from "@/lib/timezone";
import { learnStatus, type LearnStatus, type Marked } from "@/lib/learn/status";

export type LearnKind = "kana" | "kanji" | "word";

/**
 * Looks up how well the learner knows each kana, kanji or word.
 *
 * Kana count only when written from memory. Old quiz marks for kana came from
 * picking an answer out of a list, so they are kept in the database but not shown.
 */
export async function getStatusLookup(userId: string, kind: LearnKind): Promise<(id: string) => LearnStatus> {
  const [recalled, reviews, marks] = await Promise.all([
    getDaysRecalled(userId, kind),
    prisma.reviewItem.findMany({ where: { userId, kind }, select: { itemId: true } }),
    getMarks(userId, kind),
  ]);
  const inReview = new Set(reviews.map((item) => item.itemId));
  return (id) => learnStatus({ daysRecalled: recalled.get(id), inReview: inReview.has(id), marked: marks.get(id) });
}

/** On how many different days, in the learner's time zone, each item was recalled correctly. */
async function getDaysRecalled(userId: string, kind: LearnKind): Promise<Map<string, number>> {
  const offset = await getTimezoneOffset();
  const rows = await prisma.$queryRaw<{ itemId: string; days: number }[]>`
    SELECT "itemId", count(DISTINCT ("createdAt" - make_interval(mins => ${offset}::int))::date)::int AS days
    FROM "Answer"
    WHERE "userId" = ${userId} AND kind = ${kind} AND correct AND mode <> 'trace'
      AND (kind <> 'kana' OR mode = 'write')
    GROUP BY "itemId"`;
  return new Map(rows.map((row) => [row.itemId, row.days]));
}

async function getMarks(userId: string, kind: LearnKind): Promise<Map<string, Marked>> {
  if (kind === "word") {
    const rows = await prisma.vocabProgress.findMany({ where: { userId }, select: { wordId: true, status: true } });
    return new Map(rows.map((row) => [row.wordId, row.status as Marked]));
  }
  if (kind === "kanji") {
    const rows = await prisma.kanjiProgress.findMany({ where: { userId }, select: { kanjiId: true, status: true } });
    return new Map(rows.map((row) => [row.kanjiId, row.status as Marked]));
  }
  return new Map();
}

export async function getGrammarMarks(userId: string): Promise<Map<string, Marked>> {
  const rows = await prisma.grammarProgress.findMany({ where: { userId }, select: { grammarId: true, status: true } });
  return new Map(rows.map((row) => [row.grammarId, row.status as Marked]));
}
