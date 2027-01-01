// Everything the profile shows, counted from what the learner has done. Server only.
import type { AuthedUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { loadPath } from "@/lib/path/server";
import { runs, type Activity } from "@/lib/profile/activity";
import { badgesFor } from "@/lib/profile/badges";
import { localDay } from "@/lib/reviews/schedule";
import { getWrittenKanji, getWrittenRows, type Clock } from "@/lib/reviews/server";
import { buildStreet } from "@/lib/street/progress";
import { isFriend, levelOf, pointsOf } from "@/lib/street/save";
import { getStanding } from "@/lib/town25-save-server";
import { KANJI_SHOPS, KATAKANA_SHOPS } from "@/lib/street/shops";
import type { LookId } from "@/lib/street/people-art";
import type { Point } from "@/lib/strokes";

const LETTERS_SHOWN = 10;

/** Every day studied: days with an answer, and days with only a finished practice round. */
async function getActivity(userId: string, sessions: { date: Date }[], { offset }: Clock): Promise<Activity> {
  const days = await prisma.$queryRaw<{ day: string; answers: number }[]>`
    SELECT to_char("createdAt" - make_interval(mins => ${offset}::int), 'YYYY-MM-DD') AS day, count(*)::int AS answers
    FROM "Answer" WHERE "userId" = ${userId} GROUP BY 1`;
  const activity = new Map(days.map(({ day, answers }) => [day, answers]));
  for (const { date } of sessions) {
    const day = localDay(date, offset);
    if (!activity.has(day)) activity.set(day, 0);
  }
  return activity;
}

/** Different stories whose quiz was finished. */
function countStories(notes: (string | null)[]): number {
  const ids = notes.flatMap((note) => {
    try {
      const { storyId } = JSON.parse(note ?? "{}") as { storyId?: unknown };
      return typeof storyId === "string" ? [storyId] : [];
    } catch {
      // A note the learner typed.
      return [];
    }
  });
  return new Set(ids).size;
}

export async function getProfile(user: AuthedUser, clock: Clock) {
  const sessions = prisma.studySession.findMany({ where: { userId: user.id }, select: { date: true, notes: true } });
  const [{ createdAt }, activity, notes, rows, kanjiSigns, learned, tested, writing, path, town] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { createdAt: true } }),
    sessions.then((list) => getActivity(user.id, list, clock)),
    sessions.then((list) => list.map((s) => s.notes)),
    getWrittenRows(user.id, undefined, user.japaneseLevel),
    getWrittenKanji(user.id, KANJI_SHOPS.flatMap((shop) => shop.letters)),
    prisma.reviewItem.groupBy({ by: ["kind"], where: { userId: user.id, learnedAt: { not: null } }, _count: true }),
    // Tracing over a letter is practice, not an answer.
    prisma.answer.groupBy({ by: ["correct"], where: { userId: user.id, mode: { not: "trace" } }, _count: true }),
    prisma.kanaWriting.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      take: LETTERS_SHOWN,
      select: { strokes: true, kana: { select: { character: true } } },
    }),
    loadPath(user),
    getStanding(user.id),
  ]);

  const today = localDay(clock.now, clock.offset);
  const { current, longest } = runs(activity, today);
  const writtenIn = (type: string) => rows.filter((row) => row.type === type).reduce((sum, row) => sum + row.letters.filter((l) => l.written && !l.skipped).length, 0);
  const learnedOf = (kind: string) => learned.find((row) => row.kind === kind)?._count ?? 0;
  const right = tested.find((row) => row.correct)?._count ?? 0;
  const answers = tested.reduce((sum, row) => sum + row._count, 0);
  const streets = [buildStreet(rows), buildStreet(rows, KATAKANA_SHOPS), buildStreet([{ type: "kanji", letters: kanjiSigns }], KANJI_SHOPS)];
  const met = town ? (Object.keys(town.friends) as LookId[]).filter((who) => levelOf(town, who) > 0) : [];

  const totals = {
    hiragana: writtenIn("hiragana"),
    katakana: writtenIn("katakana"),
    kanji: learnedOf("kanji"),
    words: learnedOf("word"),
    days: activity.size,
    longestRun: longest,
    answers,
    stages: path.filter((s) => s.state === "done").length,
    shops: streets.reduce((sum, street) => sum + street.openCount, 0),
    stories: countStories(notes),
    friends: town ? met.filter((who) => isFriend(town, who)).length : 0,
  };

  return {
    today,
    joined: localDay(createdAt, clock.offset),
    activity,
    currentRun: current,
    /** Out of 100, or null before the first answer. */
    accuracy: answers > 0 ? Math.round((right / answers) * 100) : null,
    totals,
    badges: badgesFor(totals),
    stage: path.find((s) => s.state === "current")?.stage ?? null,
    writing: writing.map((w) => ({ character: w.kana.character, ink: w.strokes as unknown as Point[][] })),
    town: town && {
      money: town.money,
      people: met.sort((a, b) => pointsOf(town, b) - pointsOf(town, a)).map((who) => ({ who, level: levelOf(town, who) })),
    },
  };
}

export type Profile = Awaited<ReturnType<typeof getProfile>>;
