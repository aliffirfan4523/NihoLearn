import { prisma } from "@/lib/db";
import { getKnownIds } from "@/lib/learn/server";
import { passedLevel, studyLevel } from "@/lib/level";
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

/** Whether anything was studied before a month, so the calendar stops at the first one. */
export async function hasStudiedBefore(userId: string, month: Month, { offset }: Clock): Promise<boolean> {
  const before = { lt: dayStart(`${month}-01`, offset) };
  const [answer, session] = await Promise.all([
    prisma.answer.findFirst({ where: { userId, createdAt: before }, select: { id: true } }),
    prisma.studySession.findFirst({ where: { userId, date: before }, select: { id: true } }),
  ]);
  return Boolean(answer || session);
}

export interface Known {
  label: string;
  known: number;
  total: number;
}

/**
 * What is known out of everything the app holds. What a skip test passed over counts as known, unless
 * it is in reviews. Levels after N5 appear once something in them is known, or once they are being studied.
 */
export async function getKnownCounts(userId: string, japaneseLevel: string): Promise<Known[]> {
  const passed = passedLevel(japaneseLevel);
  // The levels tested out of: none for kana only, N5 and N4 for someone who passed N4.
  const tested: string[] = passed && passed !== "kana" ? jlptLevels.map(formatLevel).slice(0, jlptLevels.map(formatLevel).indexOf(passed) + 1) : [];
  const studying = studyLevel(japaneseLevel);
  const [knownKana, knownKanji, knownWords] = await Promise.all([
    getKnownIds(userId, "kana"),
    getKnownIds(userId, "kanji"),
    getKnownIds(userId, "word"),
  ]);
  // In reviews and not yet known: the only things a tested level still lacks.
  const inReviews = tested.length ? await prisma.reviewItem.findMany({ where: { userId }, select: { kind: true, itemId: true } }) : [];
  const kanaInReviews = new Set(passed ? (await prisma.reviewItem.findMany({ where: { userId, kind: "kana" }, select: { itemId: true } })).map((i) => i.itemId) : []);
  const learning = (kind: string, known: string[]) => inReviews.filter((i) => i.kind === kind && !known.includes(i.itemId)).map((i) => i.itemId);
  const [kanjiLearning, wordsLearning] = await Promise.all([
    prisma.kanji.groupBy({ by: ["jlpt"], where: { character: { in: learning("kanji", knownKanji) } }, _count: true }),
    prisma.vocabulary.groupBy({ by: ["level"], where: { id: { in: learning("word", knownWords) } }, _count: true }),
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
    const known = letters.filter((k) => knownKana.includes(k.id) || (passed !== null && !kanaInReviews.has(k.id)));
    return { label, known: known.length, total: letters.length };
  };

  return [
    kanaRow("Hiragana", "hiragana"),
    kanaRow("Katakana", "katakana"),
    ...jlptLevels.map(formatLevel).flatMap((level) => {
      const out = tested.includes(level);
      const row = (label: string, total: number, done: number, lacking: number): Known => ({ label, known: out ? total - lacking : done, total });
      return [
        row(
          `${level} kanji`,
          kanji.find((r) => r.jlpt === level)?._count ?? 0,
          kanjiDone.find((r) => r.jlpt === level)?._count ?? 0,
          kanjiLearning.find((r) => r.jlpt === level)?._count ?? 0,
        ),
        row(
          `${level} words`,
          words.find((r) => r.level === level)?._count ?? 0,
          wordsDone.find((r) => r.level === level)?._count ?? 0,
          wordsLearning.find((r) => r.level === level)?._count ?? 0,
        ),
      ].filter((r) => level === "N5" || level === studying || r.known > 0);
    }),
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
