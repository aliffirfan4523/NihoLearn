// The skip test for one learner. Server only.
import { prisma } from "@/lib/db";
import { getSingleKana } from "@/lib/path/server";
import { higherLevel, levelMark, passedLevel, type Level } from "./level";
import { buildLevelTest, gradeTest, type LevelTest, type TestAnswer, type TestResult } from "./level-test";

const WORD_POOL = 80;

export async function loadLevelTest(target: Level): Promise<LevelTest> {
  const [kana, words, kanji] = await Promise.all([
    getSingleKana(),
    target === "kana" ? [] : prisma.$queryRaw<{ id: string; word: string; reading: string; meaning: string }[]>`
      SELECT id, word, reading, meaning FROM "Vocabulary" WHERE level = ${target} AND word NOT LIKE '%～%' ORDER BY random() LIMIT ${WORD_POOL}`,
    target === "kana" ? [] : prisma.kanji.findMany({ where: { jlpt: target }, select: { character: true, meaning: true } }),
  ]);
  const short = (meaning: string) => meaning.split(/[;,]\s*/).slice(0, 2).join(", ");
  return buildLevelTest({ kana, words, kanji: kanji.map((k) => ({ character: k.character, meaning: short(k.meaning) })) });
}

/**
 * Keeps what the test showed. Passed kana are not written down one by one: with
 * a passed level, a letter with no review item counts as known. Missed items go
 * into reviews, and items already there stay as they are.
 */
export async function saveLevelTest(
  user: { id: string; japaneseLevel: string; studyWay: string | null },
  target: Level,
  answers: TestAnswer[],
): Promise<TestResult | null> {
  const result = gradeTest(target, answers);
  if (!result?.kana) return result;

  const idsOf = (kind: string) => result.missed.filter((m) => m.kind === kind).map((m) => m.itemId);
  const [kana, words, kanji] = await Promise.all([
    prisma.kana.findMany({ where: { id: { in: idsOf("kana") } }, select: { id: true } }),
    prisma.vocabulary.findMany({ where: { id: { in: idsOf("word") } }, select: { id: true } }),
    prisma.kanji.findMany({ where: { character: { in: idsOf("kanji") } }, select: { character: true } }),
  ]);
  const missed = [
    ...kana.map((k) => ({ kind: "kana", itemId: k.id })),
    ...words.map((w) => ({ kind: "word", itemId: w.id })),
    ...kanji.map((k) => ({ kind: "kanji", itemId: k.character })),
  ];
  const proven = higherLevel(passedLevel(user.japaneseLevel), result.level ? target : "kana");
  await prisma.$transaction([
    prisma.reviewItem.createMany({ data: missed.map((m) => ({ userId: user.id, ...m })), skipDuplicates: true }),
    prisma.user.update({
      where: { id: user.id },
      data: { japaneseLevel: levelMark(proven), knowsKana: true, studyWay: user.studyWay ?? "steady", profileCompleted: true },
    }),
  ]);
  return result;
}

/** Back to the start. Reviews and everything written stay. */
export async function clearLevel(userId: string): Promise<void> {
  await prisma.user.update({ where: { id: userId }, data: { japaneseLevel: "Complete Beginner", knowsKana: false } });
}
