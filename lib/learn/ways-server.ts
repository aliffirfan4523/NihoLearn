// The letters and words the six ways are made from.
import { prisma } from "@/lib/db";
import { passedLevel } from "@/lib/level";
import { getSingleKana } from "@/lib/path/server";
import { letterOrder, type KanjiCard, type LessonItem, type LessonPlan, type Letter, type WordCard } from "@/lib/reviews/lesson";
import { getKanjiPool, tidyMeaning } from "@/lib/reviews/server";
import { kanjiDrills, lessonDrills, reviewDrills, wordDrills, type Drill, type KanaWord } from "./ways";

const KATAKANA_WORD = /^[ァ-ヶー]+$/;

// The word lists never change while the server runs.
let kanaWords: Promise<KanaWord[]> | undefined;

/**
 * The beginner words, then the katakana words of the other levels: the beginner list has
 * too few of those to practise katakana with.
 */
export function getKanaWords(): Promise<KanaWord[]> {
  kanaWords ??= findKanaWords().catch((error) => {
    kanaWords = undefined;
    throw error;
  });
  return kanaWords;
}

async function findKanaWords(): Promise<KanaWord[]> {
  const [beginner, others] = await Promise.all([
    prisma.vocabulary.findMany({ where: { level: "N5" }, select: { reading: true, meaning: true }, orderBy: { id: "asc" } }),
    prisma.vocabulary.findMany({ where: { level: { in: ["N4", "N3"] } }, select: { reading: true, meaning: true }, orderBy: [{ level: "desc" }, { id: "asc" }] }),
  ]);
  const words = new Map<string, string>();
  for (const row of [...beginner, ...others.filter((r) => KATAKANA_WORD.test(r.reading))]) {
    if (!words.has(row.reading)) words.set(row.reading, tidyMeaning(row.meaning.split(";")[0]));
  }
  return [...words].map(([reading, meaning]) => ({ reading, meaning }));
}

/** How many of the latest letters count as new. */
const NEWEST = 10;

export interface Learner {
  id: string;
  knowsKana: boolean;
  japaneseLevel: string;
}

/**
 * The letters the learner can be expected to read, and the newest of them. `extra` are
 * ids in the lesson at hand, which count as read and as newest.
 */
export async function getReadableKana(user: Learner, extra: string[] = []) {
  const [kana, items] = await Promise.all([
    getSingleKana(),
    prisma.reviewItem.findMany({ where: { userId: user.id, kind: "kana" }, select: { itemId: true }, orderBy: [{ createdAt: "desc" }, { itemId: "desc" }] }),
  ]);
  const all = letterOrder(kana);
  const everything = user.knowsKana || Boolean(passedLevel(user.japaneseLevel));
  const known = new Set([...extra, ...items.map((i) => i.itemId)]);
  const newest = new Set([...new Set([...extra, ...items.map((i) => i.itemId)])].slice(0, NEWEST));
  return {
    all,
    reached: everything ? all : all.filter((k) => known.has(k.id)),
    recent: all.filter((k) => newest.has(k.id)),
  };
}

/** The practice steps of a lesson. Letters tried from memory first are not practised before the try. */
export async function loadDrills(plan: LessonPlan, user: Learner): Promise<{ drills: Drill[]; after: Drill[] }> {
  const isLetter = (item: LessonItem): item is Letter => item.kind === "kana";
  const isWord = (item: LessonItem): item is WordCard => item.kind === "word";
  const newLetters = plan.fresh.filter(isLetter).filter((item) => !item.tryFirst);
  const newWords = plan.fresh.filter(isWord);
  const oldLetters = [...plan.reviews.filter(isLetter), ...plan.fresh.filter(isLetter).filter((item) => item.tryFirst)];
  const oldWords = plan.reviews.filter(isWord);
  const isKanji = (item: LessonItem): item is KanjiCard => item.kind === "kanji";
  const newKanji = plan.fresh.filter(isKanji);
  const oldKanji = plan.reviews.filter(isKanji);

  const lessonLetters = [...plan.reviews, ...plan.fresh].filter(isLetter);
  const [{ all, reached }, words, kanjiPool] = await Promise.all([
    getReadableKana(user, lessonLetters.map((l) => l.itemId)),
    getKanaWords(),
    getKanjiPool([...newKanji, ...oldKanji].map((k) => k.itemId)),
  ]);
  const withRow = (letters: Letter[]) =>
    letters.flatMap((item) => {
      const kana = all.find((k) => k.id === item.itemId);
      return kana ? [{ ...item, type: kana.type, row: kana.row }] : [];
    });
  const meanings = (cards: WordCard[]) => cards.map((w) => ({ ...w, meaning: tidyMeaning(w.meaning.split(";")[0]) }));
  return {
    drills: [
      ...lessonDrills(withRow(newLetters), all, reached, words),
      ...wordDrills(meanings(newWords), reached, words),
      ...kanjiDrills(newKanji, kanjiPool),
    ],
    after: reviewDrills(withRow(oldLetters), meanings(oldWords), reached, words, Math.random, oldKanji, kanjiPool),
  };
}
