// The skip test: what it asks and how it is marked. Pure functions.
import { whichOne } from "@/lib/kana-twins";
import type { QuizKana } from "@/lib/practice/kana";
import { kanaRound } from "@/lib/practice/kana";
import { kanjiMeaningStep, readingStep, wordStep, type QuizWord } from "@/lib/practice/words";
import { shuffle, type Step } from "@/lib/practice/steps";
import type { Level } from "./level";
import type { ReviewKind } from "./reviews/types";

export const KANA_READ = 8;
export const KANA_WRITTEN = 3;
export const WORDS_ASKED = 8;
export const KANJI_ASKED = 6;
/** Misses allowed: 9 of the 11 kana, 11 of the 14 words and kanji. */
export const KANA_MISSES = 2;
export const LEVEL_MISSES = 3;

export interface TestItem {
  kind: ReviewKind;
  itemId: string;
}

export interface LevelTest {
  steps: Step[];
  /** What each step asks about, in the same order. */
  items: TestItem[];
}

export interface TestPool {
  kana: Array<QuizKana & { id: string }>;
  /** Words and kanji of the level being tested. Empty for a kana test. */
  words: QuizWord[];
  kanji: { character: string; meaning: string }[];
}

const hasKanji = (word: string) => /\p{Script=Han}/u.test(word);

export function buildLevelTest({ kana, words, kanji }: TestPool, random = Math.random): LevelTest {
  const written = shuffle(kana, random).slice(0, KANA_WRITTEN);
  const asked = new Set(written.map((k) => k.id));
  const rest = kana.filter((k) => !asked.has(k.id));
  // Half of each script, so passing says something about both.
  const read = ["hiragana", "katakana"].flatMap((type) => shuffle(rest.filter((k) => k.type === type), random).slice(0, KANA_READ / 2));
  const readSteps = kanaRound(read, kana, "read", KANA_READ, random);

  const kanaSteps = [
    ...readSteps.map((step) => ({ step: step as Step, item: { kind: "kana" as const, itemId: read.find((k) => k.character === step.text)!.id } })),
    ...written.map((k) => ({
      step: { type: "write", prompt: `${k.romaji}${whichOne(k.character)}, in ${k.type}`, character: k.character, romaji: k.romaji, mode: "memory" } as Step,
      item: { kind: "kana" as const, itemId: k.id },
    })),
  ];

  // Words written in kanji first: they ask more of the learner.
  const mixed = shuffle(words, random);
  const picked = [...mixed.filter((w) => hasKanji(w.word)), ...mixed.filter((w) => !hasKanji(w.word))].slice(0, WORDS_ASKED);
  const wordSteps = picked.map((w, i) => ({
    // The reading is not shown beside the meaning question: reading it is part of the test.
    step: (i % 2 && hasKanji(w.word) ? readingStep(w, words, random) : { ...wordStep(w, words, "meaning", random), clue: undefined }) as Step,
    item: { kind: "word" as const, itemId: w.id },
  }));
  const kanjiSteps = shuffle(kanji, random).slice(0, KANJI_ASKED).map((k) => ({
    step: kanjiMeaningStep(k, kanji, random) as Step,
    item: { kind: "kanji" as const, itemId: k.character },
  }));

  const all = [...shuffle(kanaSteps, random), ...shuffle([...wordSteps, ...kanjiSteps], random)];
  return { steps: all.map((a) => a.step), items: all.map((a) => a.item) };
}

export type TestAnswer = TestItem & { correct: boolean };

export interface TestResult {
  kana: boolean;
  /** Null when only kana were tested. */
  level: boolean | null;
  /** What goes into reviews. Nothing from a part that was failed. */
  missed: TestItem[];
}

/** Null when the answers are not a whole test. */
export function gradeTest(target: Level, answers: TestAnswer[]): TestResult | null {
  const unique = [...new Map(answers.map((a) => [`${a.kind}:${a.itemId}`, a])).values()];
  const kana = unique.filter((a) => a.kind === "kana");
  const rest = unique.filter((a) => a.kind !== "kana");
  if (kana.length !== KANA_READ + KANA_WRITTEN) return null;
  if (target !== "kana" && rest.length !== WORDS_ASKED + KANJI_ASKED) return null;

  const missedOf = (list: TestAnswer[]) => list.filter((a) => !a.correct).map(({ kind, itemId }) => ({ kind, itemId }));
  const kanaPassed = missedOf(kana).length <= KANA_MISSES;
  const levelPassed = target === "kana" ? null : kanaPassed && missedOf(rest).length <= LEVEL_MISSES;
  return {
    kana: kanaPassed,
    level: levelPassed,
    missed: kanaPassed ? [...missedOf(kana), ...(levelPassed ? missedOf(rest) : [])] : [],
  };
}
