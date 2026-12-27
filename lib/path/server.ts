// The path for one learner. Server only.
import { whichOne } from "@/lib/kana-twins";
import { prisma } from "@/lib/db";
import { COMBO_ROWS } from "@/lib/kana-groups";
import { getGrammarMarks } from "@/lib/learn/server";
import { kanaRound } from "@/lib/practice/kana";
import { gapStep } from "@/lib/practice/grammar";
import { shuffle, type Step } from "@/lib/practice/steps";
import { wordStep, type QuizWord } from "@/lib/practice/words";
import { letterOrder } from "@/lib/reviews/lesson";
import { readStudyWay } from "@/lib/settings";
import { canTrace } from "@/lib/strokes";
import { passedLevel, pastN5 } from "@/lib/level";
import { getPoint } from "./points";
import { CHECK_QUESTIONS, buildPath, combinedMark, stageMark, type StageProgress } from "./progress";
import { NOT_ASKED, STAGES, type Stage } from "./stages";

/** Every single letter the app teaches by hand, in order. */
export async function getSingleKana() {
  return letterOrder(await prisma.kana.findMany()).filter((k) => canTrace(k.character) && !NOT_ASKED.includes(k.character));
}

const senses = (list: string) => list.split(/;\s*/);

// Word ids differ between imports, but never change while the server runs.
let wordIds: Promise<Map<string, string>> | undefined;

/** Vocabulary ids of the path's words, by "word/reading". */
export function getPathWordIds(): Promise<Map<string, string>> {
  wordIds ??= findWordIds().catch((error) => {
    wordIds = undefined;
    throw error;
  });
  return wordIds;
}

async function findWordIds() {
  const rows = await prisma.vocabulary.findMany({ where: { level: "N5" }, select: { id: true, word: true, reading: true }, orderBy: { id: "asc" } });
  const byKey = new Map<string, string>();
  for (const row of rows) {
    for (const word of senses(row.word)) {
      // Verbs made from nouns are stored as "べんきょう (する)".
      for (const reading of senses(row.reading)) {
        const key = `${word}/${reading.replace(/\s*\(.*\)$/, "")}`;
        if (!byKey.has(key)) byKey.set(key, row.id);
      }
    }
  }
  return new Map(STAGES.flatMap((s) => s.words).flatMap((key) => (byKey.has(key) ? [[key, byKey.get(key)!] as const] : [])));
}

type Started = { kind: string; itemId: string; learnedAt: Date | null; lastReviewedAt: Date | null };

/** `items` saves a query when the caller already has the learner's review items. */
export async function loadPath(user: { id: string; knowsKana: boolean; japaneseLevel: string; studyWay?: string | null }, items?: Started[]): Promise<StageProgress[]> {
  const [letters, ids, marks, started] = await Promise.all([
    getSingleKana(),
    getPathWordIds(),
    getGrammarMarks(user.id),
    items ?? prisma.reviewItem.findMany({
      where: { userId: user.id, kind: { in: ["kana", "word"] } },
      select: { kind: true, itemId: true, learnedAt: true, lastReviewedAt: true },
    }),
  ]);
  // With a passed level, a letter with no review item is one the test let them skip.
  const skipped = passedLevel(user.japaneseLevel) ? skippedKana(letters, started) : [];
  return buildPath({
    allDone: pastN5(user.japaneseLevel),
    knowsKana: user.knowsKana,
    letters,
    wordIds: ids,
    marks,
    way: readStudyWay(user.studyWay),
    written: new Set([...skipped, ...started.filter((i) => i.kind === "kana" && i.learnedAt).map((i) => i.itemId)]),
    studied: new Set(started.filter((i) => i.kind === "word" && i.lastReviewedAt).map((i) => i.itemId)),
  });
}

/** The ids of the letters that have no review item. */
export function skippedKana(letters: { id: string }[], items: { itemId: string }[]): string[] {
  const inReviews = new Set(items.map((i) => i.itemId));
  return letters.filter((l) => !inReviews.has(l.id)).map((l) => l.id);
}

/** A stage's words. In the letter stages they are written in kana, which is all the learner can read. */
export async function getStageWords(stage: Stage): Promise<QuizWord[]> {
  const ids = await getPathWordIds();
  const words = await prisma.vocabulary.findMany({
    where: { id: { in: stage.words.flatMap((word) => ids.get(word) ?? []) } },
    select: { id: true, word: true, reading: true, meaning: true },
  });
  return stage.letters ? words.map((w) => ({ ...w, word: w.reading })) : words;
}

/** The letters of a stage, combined ones included. */
export async function getStageKana(stage: Stage) {
  if (!stage.letters) return [];
  const { script, rows, combined } = stage.letters;
  return prisma.kana.findMany({
    where: { type: script, row: { in: combined ? [...rows, ...COMBO_ROWS] : rows } },
    select: { id: true, character: true, romaji: true, type: true, row: true },
  });
}

const WRITTEN_IN_CHECK = 5;

/** Ten questions on one stage. Answers count for reviews only for items the learner has started. */
export async function getStageCheck(userId: string, stage: Stage): Promise<Step[]> {
  const [kana, words, others, started] = await Promise.all([
    getStageKana(stage),
    getStageWords(stage),
    prisma.$queryRaw<QuizWord[]>`SELECT id, word, reading, meaning FROM "Vocabulary" WHERE level = 'N5' AND word NOT LIKE '%～%' ORDER BY random() LIMIT 40`,
    prisma.reviewItem.findMany({ where: { userId, kind: { in: ["kana", "word"] }, lastReviewedAt: { not: null } }, select: { itemId: true } }),
  ]);
  const startedIds = new Set(started.map((i) => i.itemId));
  const save = (kind: "kana" | "word", itemId: string) => (startedIds.has(itemId) ? { kind, itemId } : undefined);

  const writable = shuffle(kana.filter((k) => canTrace(k.character) && !NOT_ASKED.includes(k.character))).slice(0, WRITTEN_IN_CHECK);
  const write = writable.map((k): Step => ({
    type: "write", prompt: `${k.romaji}${whichOne(k.character)}, in ${k.type}`, character: k.character, romaji: k.romaji, mode: "memory", save: save("kana", k.id),
  }));
  // Letters asked in writing are not shown again to be read.
  const asked = new Set(writable.map((k) => k.id));
  const read = kana.length > 0 ? kanaRound(kana.filter((k) => !asked.has(k.id)), kana, "read", 2) : [];
  const patterns = shuffle(stage.patterns).slice(0, 5).flatMap((id): Step[] => {
    const point = getPoint(id);
    return point ? [gapStep(shuffle(point.questions)[0])] : [];
  });

  const room = CHECK_QUESTIONS - write.length - read.length - patterns.length;
  const wordSteps = shuffle(words).slice(0, room).map((w, i): Step => ({
    ...wordStep(w, others, i % 2 && !stage.letters ? "japanese" : "meaning"), save: save("word", w.id),
  }));
  return [...write, ...shuffle([...read, ...patterns, ...wordSteps])];
}

/** Ten combined letters of the stage's script to read. */
export async function getCombinedRound(stage: Stage): Promise<Step[]> {
  const kana = (await getStageKana(stage)).filter((k) => COMBO_ROWS.includes(k.row));
  return kanaRound(kana, kana, "read", CHECK_QUESTIONS);
}

/** Notes that a pattern was studied. A status the learner already has is never lowered. */
export async function markPattern(userId: string, id: string): Promise<boolean> {
  const point = getPoint(id);
  if (!point) return false;
  await prisma.grammarProgress.createMany({ data: [{ userId, grammarId: id, level: point.level, status: "reviewing" }], skipDuplicates: true });
  await prisma.grammarProgress.updateMany({ where: { userId, grammarId: id, status: "unlearned" }, data: { status: "reviewing" } });
  return true;
}

const PATH_LEVEL = "Path";

/** Notes a passed check, or a passed round of combined letters. */
export async function markPassed(userId: string, stage: Stage, part: "check" | "combined"): Promise<void> {
  const grammarId = part === "check" ? stageMark(stage.number) : combinedMark(stage.number);
  await prisma.grammarProgress.createMany({
    data: [{ userId, grammarId, level: PATH_LEVEL, status: "mastered", masteredAt: new Date() }],
    skipDuplicates: true,
  });
}
