import { whichOne } from "@/lib/kana-twins";
import { prisma } from "@/lib/db";
import { passedLevel } from "@/lib/level";
import { getSingleKana, skippedKana } from "@/lib/path/server";
import { getKanjiStrokes } from "@/lib/learn/kanji";
import { buildCloze, type StorySentence } from "@/lib/practice/cloze";
import { orderSentences, type OrderSentence } from "@/lib/everyday/sentences";
import { everydayParticles } from "@/lib/everyday/particles";
import type { Mistake } from "@/lib/practice/mistakes";
import { findSentences } from "@/lib/practice/heard";
import { heardStep, storySentences } from "@/lib/practice/listening";
import { pointRound } from "@/lib/practice/n5-points";
import { gapStep, orderStep, particleQuestion } from "@/lib/practice/grammar";
import otherReadings from "@/lib/data/other-readings.json";
import { meanTheSame } from "@/lib/practice/meaning";
import { kanjiMeaningStep, readingStep, wordReveal, wordStep, type QuizWord, type WordWay, canType, lookAlikeStep, recallStep } from "@/lib/practice/words";
import { HAS_LOOK_ALIKE, lookAlikesOf } from "@/lib/learn/look-alikes";
import { pickOptions, shuffle, type ChoiceStep, type Step, type WriteStep } from "@/lib/practice/steps";
import type { JlptLevelSlug } from "@/lib/routes";
import { canTrace } from "@/lib/strokes";
import { isWord, readingOf, textOf, type StoryLevel } from "@/lib/stories/model";
import { stories as appStories } from "@/lib/stories/stories";

export const ROUND = 10;

/** Items the learner has started, the least settled first. */
const weakest = (userId: string, kinds: string[]) =>
  prisma.reviewItem.findMany({
    where: { userId, kind: { in: kinds }, lastReviewedAt: { not: null } },
    orderBy: [{ stage: "asc" }, { dueAt: "asc" }],
    select: { kind: true, itemId: true },
  });

const firstOf = (list: string) => list.split(/;\s*/)[0];

async function kanaSteps(itemIds: string[]): Promise<Map<string, WriteStep>> {
  const rows = await prisma.kana.findMany({ where: { id: { in: itemIds } } });
  return new Map(
    rows.filter((k) => canTrace(k.character)).map((k) => [k.id, {
      type: "write",
      prompt: `${k.romaji}${whichOne(k.character)}, in ${k.type}`,
      character: k.character,
      romaji: k.romaji,
      mode: "memory",
      save: { kind: "kana", itemId: k.id },
    }]),
  );
}

/** Kana the skip test passed over: they have no review schedule, and can still be practised. */
async function skippedForPractice(userId: string, japaneseLevel: string): Promise<string[]> {
  if (!passedLevel(japaneseLevel)) return [];
  const [kana, items] = await Promise.all([getSingleKana(), prisma.reviewItem.findMany({ where: { userId, kind: "kana" }, select: { itemId: true } })]);
  const traceable = kana.filter((k) => canTrace(k.character));
  return skippedKana(traceable, items);
}

export async function getKanaRound(userId: string, japaneseLevel: string): Promise<Step[]> {
  const [items, skipped] = await Promise.all([weakest(userId, ["kana"]), skippedForPractice(userId, japaneseLevel)]);
  const ids = [...items.map((i) => i.itemId), ...shuffle(skipped).slice(0, ROUND)];
  const steps = await kanaSteps(ids);
  return shuffle(ids.flatMap((id) => steps.get(id) ?? []).slice(0, ROUND));
}

/** Kanji the learner has written or marked, for "Kanji from memory". */
export async function startedKanji(userId: string): Promise<string[]> {
  const [reviews, marks] = await Promise.all([
    weakest(userId, ["kanji"]),
    prisma.kanjiProgress.findMany({ where: { userId, status: { not: "unlearned" } }, orderBy: { updatedAt: "asc" }, select: { kanjiId: true } }),
  ]);
  return [...new Set([...reviews.map((r) => r.itemId), ...marks.map((m) => m.kanjiId)])];
}

async function kanjiStep(character: string, mode: WriteStep["mode"]): Promise<WriteStep | null> {
  const kanji = await prisma.kanji.findUnique({ where: { character }, select: { jlpt: true, meaning: true } });
  if (!kanji) return null;
  const strokes = (await getKanjiStrokes(kanji.jlpt.toLowerCase() as JlptLevelSlug))[character];
  if (!strokes) return null;
  return { type: "write", prompt: kanji.meaning.replace(/;\s*/g, ", "), character, mode, strokes, save: { kind: "kanji", itemId: character } };
}

export async function getKanjiRound(userId: string): Promise<Step[]> {
  const characters = (await startedKanji(userId)).slice(0, ROUND);
  const steps = await Promise.all(characters.map((character) => kanjiStep(character, "memory")));
  return shuffle(steps.filter((step) => step !== null));
}

/** One kanji: over the guide first, then from memory. */
export async function getSingleKanji(character: string): Promise<Step[]> {
  const steps = await Promise.all([kanjiStep(character, "trace"), kanjiStep(character, "memory")]);
  return steps.filter((step) => step !== null);
}

const randomWords = (count: number, level = "N5") => prisma.$queryRaw<QuizWord[]>`
  SELECT id, word, reading, meaning FROM "Vocabulary"
  WHERE level = ${level} AND word NOT LIKE '%～%' ORDER BY random() LIMIT ${count}`;

function meaningStep(w: QuizWord, others: QuizWord[], change: Partial<ChoiceStep>): ChoiceStep {
  const answer = firstOf(w.meaning);
  return {
    type: "choice",
    question: "What does it mean?",
    // Not a word that means the same, nor one that sounds the same: either would be a right answer too.
    options: pickOptions(answer, others.filter((o) => o.id !== w.id && !meanTheSame(o.meaning, w.meaning) && firstOf(o.reading) !== firstOf(w.reading)).map((o) => firstOf(o.meaning))),
    answer,
    reveal: wordReveal(w),
    ...change,
  };
}

/** Words being learned come first, then others from the N5 list. Only the first kind is saved. */
export async function getListeningRound(userId: string): Promise<Step[]> {
  const [items, others] = await Promise.all([weakest(userId, ["word"]), randomWords(40)]);
  const started = await prisma.vocabulary.findMany({ where: { id: { in: items.map((i) => i.itemId) } }, take: ROUND });
  const ids = new Set(started.map((w) => w.id));
  const words = [...started, ...others.filter((w) => !ids.has(w.id))].slice(0, ROUND);
  return shuffle(words).map((w) =>
    meaningStep(w, others, {
      question: "What did you hear?",
      sound: firstOf(w.reading),
      save: ids.has(w.id) ? { kind: "word", itemId: w.id } : undefined,
    }),
  );
}

/** Ten questions from everything started, weakest first: letters to write and words to read. */
export async function getMixedRound(userId: string): Promise<Step[]> {
  const items = (await weakest(userId, ["kana", "word"])).slice(0, ROUND * 2);
  const idsOf = (kind: string) => items.filter((i) => i.kind === kind).map((i) => i.itemId);
  const [letters, words, others] = await Promise.all([
    kanaSteps(idsOf("kana")),
    prisma.vocabulary.findMany({ where: { id: { in: idsOf("word") } } }),
    randomWords(40),
  ]);
  const byId = new Map<string, Step>(letters);
  for (const w of words) byId.set(w.id, meaningStep(w, others, { text: firstOf(w.word), save: { kind: "word", itemId: w.id } }));
  return items.flatMap((i) => byId.get(i.itemId) ?? []).slice(0, ROUND);
}

/** The most missed things of every kind, asked in a mixed order. */
export async function getMistakeRound(mistakes: Mistake[]): Promise<Step[]> {
  const chosen = mistakes.slice(0, ROUND);
  const idsOf = (kind: Mistake["kind"]) => chosen.filter((m) => m.kind === kind).map((m) => m.itemId);
  const [letters, others, kanji, sentences] = await Promise.all([
    kanaSteps(idsOf("kana")),
    randomWords(40),
    Promise.all(idsOf("kanji").map((id) => kanjiStep(id, "memory"))),
    findSentences(idsOf("sentence")),
  ]);
  // Wrong meanings for a sentence come from the other story lines.
  const meanings = [...new Set([...storySentences().values()].map((s) => s.translation))];
  const kanjiSteps = new Map(kanji.flatMap((step) => (step ? [[step.character, step] as const] : [])));
  return shuffle(chosen.flatMap((m): Step[] => {
    if (m.kind === "word") {
      const word = { id: m.itemId, word: m.text, reading: m.reading, meaning: m.meaning };
      return [meaningStep(word, others, { text: m.text, save: { kind: "word", itemId: m.itemId } })];
    }
    if (m.kind === "grammar") return pointRound(1, Math.random, [m.itemId]);
    if (m.kind === "sentence") {
      const line = sentences.get(m.itemId);
      return line ? [heardStep(line, meanings)] : [];
    }
    const step = m.kind === "kana" ? letters.get(m.itemId) : kanjiSteps.get(m.itemId);
    return step ? [step] : [];
  }));
}

/** A round from the learner's own list. Words already in their reviews count there too. */
export async function listRound(userId: string, words: QuizWord[], way: WordWay): Promise<Step[]> {
  const picked = shuffle(words).slice(0, ROUND);
  // Wrong answers from the whole list first, and from the word list at large when it is short.
  const [others, items] = await Promise.all([
    randomWords(40, "N5"),
    prisma.reviewItem.findMany({ where: { userId, kind: "word", itemId: { in: picked.map((w) => w.id) } }, select: { itemId: true } }),
  ]);
  const reviewed = new Set(items.map((i) => i.itemId));
  return picked.map((w) => ({
    // A pattern such as ～円 cannot be typed, so it is picked instead.
    ...(way === "type" && canType(w) ? recallStep(w, words) : wordStep(w, words.length > 3 ? words : [...words, ...others], way === "type" ? "japanese" : way)),
    ...(reviewed.has(w.id) ? { save: { kind: "word" as const, itemId: w.id } } : { offer: { itemId: w.id, text: w.word.split(/;\s*/)[0] } }),
  }));
}

/** Words of one level. The ones being learned come first, up to half the round, so there is always something new. */
export async function getWordRound(userId: string, level: string, way: WordWay): Promise<Step[]> {
  // Typing needs the whole level, to know every other word that means the same.
  const [items, others] = await Promise.all([
    weakest(userId, ["word"]),
    way === "type" ? prisma.vocabulary.findMany({ where: { level }, select: { id: true, word: true, reading: true, meaning: true } }).then((all) => shuffle(all.filter(canType))) : randomWords(60, level),
  ]);
  const started = await prisma.vocabulary.findMany({ where: { level, id: { in: items.map((i) => i.itemId) } } });
  const byId = new Map(started.map((w) => [w.id, w]));
  const learning = items.flatMap((i) => byId.get(i.itemId) ?? []).slice(0, ROUND / 2);
  const words = [...learning.filter((w) => way !== "type" || canType(w)), ...others.filter((w) => !byId.has(w.id))].slice(0, ROUND);
  return shuffle(words).map((w) => ({
    ...(way === "type" ? recallStep(w, others) : wordStep(w, others, way)),
    ...(byId.has(w.id) ? { save: { kind: "word" as const, itemId: w.id } } : { offer: { itemId: w.id, text: firstOf(w.word) } }),
  }));
}

/** Short words, which fit side by side on a phone. */
export const fitsGame = (w: QuizWord) => firstOf(w.word).length <= 4;
export const getGameWords = async () => (await randomWords(300)).filter(fitsGame).slice(0, 120);

export async function getKanjiMeaningRound(level: string): Promise<Step[]> {
  const kanji = shuffle(await prisma.kanji.findMany({ where: { jlpt: level }, select: { character: true, meaning: true } }));
  return kanji.slice(0, ROUND).map((k) => kanjiMeaningStep(k, kanji));
}

/** Kanji of the level that have a double, asked against it. The double may be from another level. */
export async function getLookAlikeRound(level: string): Promise<Step[]> {
  const select = { character: true, meaning: true, jlpt: true };
  const signs = await prisma.kanji.findMany({ where: { OR: [{ jlpt: level }, { character: { in: HAS_LOOK_ALIKE } }] }, select });
  const byCharacter = new Map(signs.map((k) => [k.character, k]));
  const ofLevel = signs.filter((k) => k.jlpt === level);
  const asked = shuffle(ofLevel.filter((k) => lookAlikesOf(k.character).some((c) => byCharacter.has(c)))).slice(0, ROUND);
  return asked.map((k) => lookAlikeStep(k, lookAlikesOf(k.character).flatMap((c) => byCharacter.get(c) ?? []), ofLevel));
}

/** Words of the level that are written in kanji. The kanji table's own readings have gaps, the word list's do not. */
export async function getKanjiReadingRound(level: string): Promise<Step[]> {
  const words = await prisma.$queryRaw<QuizWord[]>`
    SELECT id, word, reading, meaning FROM "Vocabulary"
    WHERE level = ${level} AND word NOT LIKE '%～%' AND word ~ '[一-龠]' ORDER BY random() LIMIT 200`;
  return words.slice(0, ROUND).map((w) => readingStep(w, words, Math.random, otherReadings));
}

export async function getParticleRound(level: OrderSentence["level"]): Promise<Step[]> {
  const questions =
    level === "Everyday" ? everydayParticles : (await prisma.particleExercise.findMany({ where: { level } })).map(particleQuestion);
  return shuffle(questions).slice(0, ROUND).map((question) => gapStep(question));
}

export const getOrderRound = (level: OrderSentence["level"]): Step[] =>
  shuffle(orderSentences.filter((sentence) => sentence.level === level)).slice(0, ROUND).map((sentence) => orderStep(sentence));

/** A level's stories from the app, in the shape the gap questions are built from. Only real words can be the gap. */
function storyGaps(level: StoryLevel): StorySentence[] {
  return appStories.filter((story) => story.level === level).flatMap((story) =>
    story.lines.map((line) => ({
      fullEnglish: line.english,
      tokens: line.tokens.map((t) => (isWord(t) ? { text: textOf(t), furigana: readingOf(t), meaning: t.kind === "word" ? t.meaning : undefined } : { text: t })),
    })));
}

export async function getClozeRound(level: StoryLevel = "N5"): Promise<Step[]> {
  if (level !== "N5") return buildCloze(storyGaps(level), ROUND);
  const stories = await prisma.readingStory.findMany({ where: { level: "N5" }, select: { sentences: true } });
  return buildCloze(stories.flatMap((s) => JSON.parse(s.sentences) as StorySentence[]), ROUND);
}

/** How much there is to practise, for the Practice page. */
export async function getReadyCounts(userId: string, japaneseLevel: string) {
  const [items, kanji, skipped] = await Promise.all([weakest(userId, ["kana", "word"]), startedKanji(userId), skippedForPractice(userId, japaneseLevel)]);
  const kana = items.filter((i) => i.kind === "kana").length + skipped.length;
  return { kana, kanji: kanji.length, mixed: items.length };
}
