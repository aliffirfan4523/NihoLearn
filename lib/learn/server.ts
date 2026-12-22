import { prisma } from "@/lib/db";
import { learnerClock } from "@/lib/reviews/server";
import { withWordIds } from "@/lib/services/word-ids";
import { learnStatus, type LearnStatus, type Marked } from "@/lib/learn/status";

export type LearnKind = "kana" | "kanji" | "word";

/**
 * Looks up how well the learner knows each kana, kanji or word.
 *
 * Kana count only when written from memory. Old quiz marks for kana came from
 * picking an answer out of a list, so they are kept in the database but not shown.
 */
export async function getStatusLookup(userId: string, kind: LearnKind): Promise<(id: string) => LearnStatus> {
  return (await loadStatuses(userId, kind)).statusOf;
}

/** The ids of everything the learner knows. */
export async function getKnownIds(userId: string, kind: LearnKind): Promise<string[]> {
  const { started, statusOf } = await loadStatuses(userId, kind);
  return started.filter((id) => statusOf(id) === "known");
}

async function loadStatuses(userId: string, kind: LearnKind) {
  const [recalled, reviews, marks] = await Promise.all([
    getDaysRecalled(userId, kind),
    prisma.reviewItem.findMany({ where: { userId, kind }, select: { itemId: true } }),
    getMarks(userId, kind),
  ]);
  const inReview = new Set(reviews.map((item) => item.itemId));
  return {
    started: [...new Set([...recalled.keys(), ...inReview, ...marks.keys()])],
    statusOf: (id: string) => learnStatus({ daysRecalled: recalled.get(id), inReview: inReview.has(id), marked: marks.get(id) }),
  };
}

/** On how many different days, in the learner's time zone, each item was recalled correctly. */
async function getDaysRecalled(userId: string, kind: LearnKind): Promise<Map<string, number>> {
  const { offset } = await learnerClock();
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
    // Older quizzes saved the word itself instead of its id.
    const rows = await withWordIds(
      await prisma.vocabProgress.findMany({ where: { userId }, orderBy: { updatedAt: "asc" }, select: { wordId: true, level: true, status: true } }),
    );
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
