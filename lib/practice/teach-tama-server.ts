// The words and kanji the learner has learned, for Teach Tama. Server only.
import { prisma } from "@/lib/db";
import { findKanjiStrokes } from "@/lib/learn/kanji";
import { startedKanji } from "@/lib/practice/server";
import { shuffle } from "./steps";
import type { Learned } from "./teach-tama-subjects";
import type { QuizWord } from "./words";

/** Enough for many rounds, without sending every stroke of every kanji to the page. */
const KANJI_SENT = 60;

export async function getTaught(userId: string, stageWords: QuizWord[]): Promise<Pick<Learned, "words" | "kanji">> {
  const [items, characters] = await Promise.all([
    prisma.reviewItem.findMany({ where: { userId, kind: "word", lastReviewedAt: { not: null } }, select: { itemId: true } }),
    startedKanji(userId),
  ]);
  const [started, kanji, strokes] = await Promise.all([
    prisma.vocabulary.findMany({ where: { id: { in: items.map((i) => i.itemId) } }, select: { id: true, word: true, reading: true, meaning: true } }),
    prisma.kanji.findMany({ where: { character: { in: characters } }, select: { character: true, meaning: true } }),
    findKanjiStrokes(characters),
  ]);
  return {
    words: [...stageWords, ...started],
    kanji: shuffle(kanji.flatMap((k) => (strokes[k.character] ? [{ ...k, strokes: strokes[k.character] }] : []))).slice(0, KANJI_SENT),
  };
}
