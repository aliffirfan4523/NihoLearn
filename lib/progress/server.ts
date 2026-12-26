import { prisma } from "@/lib/db";
import { getKnownIds } from "@/lib/learn/server";
import { monthAfter, type Month } from "@/lib/progress/calendar";
import { comingEnd, comingUp } from "@/lib/progress/coming";
import { dayStart, localDay, type Day } from "@/lib/reviews/schedule";
import type { Clock } from "@/lib/reviews/server";
import type { ReviewKind } from "@/lib/reviews/types";
import { readStudyWay } from "@/lib/settings";
import { formatLevel, jlptLevels } from "@/lib/routes";
import { canTrace, type MistakeKind } from "@/lib/strokes";

/** What the lessons will ask for over the next week. */
export async function getComingReviews(userId: string, clock: Clock, studyWay?: string | null) {
  // The same kinds a lesson asks: kanji only once a way of studying them is chosen.
  const kinds: ReviewKind[] = readStudyWay(studyWay) ? ["kana", "word", "kanji"] : ["kana", "word"];
  const items = await prisma.reviewItem.findMany({ where: { userId, kind: { in: kinds }, dueAt: { lt: comingEnd(clock) } }, select: { dueAt: true } });
  return comingUp(items.map((i) => i.dueAt), clock);
}

/** The days of a month with at least one answer or finished practice round. */
export async function getStudyDays(userId: string, month: Month, { offset }: Clock): Promise<Set<Day>> {
  const during = { gte: dayStart(`${month}-01`, offset), lt: dayStart(`${monthAfter(month)}-01`, offset) };
  const [answers, sessions] = await Promise.all([
    prisma.$queryRaw<{ day: string }[]>`
      SELECT DISTINCT to_char("createdAt" - make_interval(mins => ${offset}::int), 'YYYY-MM-DD') AS day
      FROM "Answer" WHERE "userId" = ${userId} AND "createdAt" >= ${during.gte} AND "createdAt" < ${during.lt}`,
    prisma.studySession.findMany({ where: { userId, date: during }, select: { date: true } }),
  ]);
  return new Set([...answers.map((a) => a.day), ...sessions.map((s) => localDay(s.date, offset))]);
}

export interface Known {
  label: string;
  known: number;
  total: number;
}

/** What is known out of everything the app holds. Levels after N5 appear once something in them is known. */
export async function getKnownCounts(userId: string): Promise<Known[]> {
  const [knownKana, knownKanji, knownWords] = await Promise.all([
    getKnownIds(userId, "kana"),
    getKnownIds(userId, "kanji"),
    getKnownIds(userId, "word"),
  ]);
  const [kana, kanji, kanjiDone, words, wordsDone] = await Promise.all([
    prisma.kana.findMany({ select: { id: true, character: true, type: true } }),
    prisma.kanji.groupBy({ by: ["jlpt"], _count: true }),
    prisma.kanji.groupBy({ by: ["jlpt"], where: { character: { in: knownKanji } }, _count: true }),
    prisma.vocabulary.groupBy({ by: ["level"], _count: true }),
    prisma.vocabulary.groupBy({ by: ["level"], where: { id: { in: knownWords } }, _count: true }),
  ]);
  // The 46 basic letters: no marks (が) and no pairs (きゃ).
  const basic = kana.filter((k) => canTrace(k.character) && k.character.normalize("NFD").length === 1);
  const kanaRow = (label: string, type: string): Known => {
    const letters = basic.filter((k) => k.type === type);
    return { label, known: letters.filter((k) => knownKana.includes(k.id)).length, total: letters.length };
  };

  return [
    kanaRow("Hiragana", "hiragana"),
    kanaRow("Katakana", "katakana"),
    ...jlptLevels.map(formatLevel).flatMap((level) =>
      [
        {
          label: `${level} kanji`,
          known: kanjiDone.find((row) => row.jlpt === level)?._count ?? 0,
          total: kanji.find((row) => row.jlpt === level)?._count ?? 0,
        },
        {
          label: `${level} words`,
          known: wordsDone.find((row) => row.level === level)?._count ?? 0,
          total: words.find((row) => row.level === level)?._count ?? 0,
        },
      ].filter((row) => level === "N5" || row.known > 0),
    ),
  ];
}

export interface TroubleSpot {
  character: string;
  /** JLPT level of a kanji. Empty for kana. */
  level: string | null;
  misses: number;
  tries: number;
  /** The most common kind of slip. */
  mistake: MistakeKind | null;
}

/** Characters missed at least twice from memory in the last 30 days, the worst first. */
export async function getTroubleSpots(userId: string, { now }: Clock): Promise<TroubleSpot[]> {
  const since = new Date(now.getTime() - 30 * 86_400_000);
  return prisma.$queryRaw<TroubleSpot[]>`
    SELECT coalesce(k.character, a."itemId") AS character, kanji.jlpt AS level,
      count(*) FILTER (WHERE NOT a.correct)::int AS misses,
      count(*)::int AS tries,
      mode() WITHIN GROUP (ORDER BY a.mistake) FILTER (WHERE NOT a.correct) AS mistake
    FROM "Answer" a LEFT JOIN "Kana" k ON a.kind = 'kana' AND k.id = a."itemId"
      LEFT JOIN "Kanji" kanji ON a.kind = 'kanji' AND kanji.character = a."itemId"
    WHERE a."userId" = ${userId} AND a.kind IN ('kana', 'kanji') AND a.mode = 'write' AND a."createdAt" >= ${since}
    GROUP BY 1, 2 HAVING count(*) FILTER (WHERE NOT a.correct) >= 2
    ORDER BY misses DESC, tries, 1 LIMIT 3`;
}
