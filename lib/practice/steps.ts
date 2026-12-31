import type { IncomingAnswer } from "@/lib/reviews/types";
import type { TraceMode } from "@/lib/strokes";

/** Where an answer is saved. Left out when the learner has not started the item. */
export type SaveTo = { kind: IncomingAnswer["kind"]; itemId: string };

export interface WriteStep {
  type: "write";
  /** What the learner is shown instead of the character: "nu", or "sun, day". */
  prompt: string;
  character: string;
  romaji?: string;
  mode: TraceMode;
  strokes?: string[];
  save?: SaveTo;
}

export interface ChoiceStep {
  type: "choice";
  question: string;
  /** Large Japanese text above the choices. */
  text?: string;
  /** Small text under it, such as the English sentence. */
  clue?: string;
  /** Played when the step opens, and again from a button. */
  sound?: string;
  /** Offers the sound again at a slower pace, for a whole sentence. */
  slower?: boolean;
  options: string[];
  optionsAreJapanese?: boolean;
  answer: string;
  /** The word and what it means, shown afterwards. */
  reveal: string;
  save?: SaveTo;
  /** A word the learner has not started. If it is missed, they can add it to their lessons. */
  offer?: { itemId: string; text: string };
}

/** Tiles to put in order. Which orders are right is decided by isRightOrder. */
export interface OrderStep {
  type: "order";
  groups: string[][];
  tiles: string[];
  clue: string;
  reading: string;
  reveal: string;
}

/** See a letter and type its sound. */
export interface TypeStep {
  type: "type";
  character: string;
  romaji: string;
  reveal: string;
  /** `character` is a whole word, typed by sound in any common spelling. */
  isWord?: boolean;
}

/** Two columns to join up: each letter or word with its sound or meaning. */
export interface MatchStep {
  type: "match";
  /** `say` is what a tap reads out, when the Japanese on its own would be read some other way. */
  pairs: { japanese: string; latin: string; say?: string }[];
  /** The right-hand column, in the order shown. */
  order: string[];
  reveal: string;
}

/** Read the English and type the word. */
export interface RecallStep {
  type: "recall";
  /** What to do. */
  question: string;
  /** The Japanese it starts from, if any. */
  text?: string;
  clue: string;
  /** Every spelling and reading that is right. */
  accept: { japanese: string; reading: string }[];
  reveal: string;
  save?: ChoiceStep["save"];
  offer?: ChoiceStep["offer"];
}

/** See a letter, say it, then hear it and say how it went. */
export interface SayStep {
  type: "say";
  character: string;
  romaji: string;
  reveal: string;
}

/** A word to put together from letter tiles. */
export interface BuildStep {
  type: "build";
  /** The word in kana. */
  answer: string;
  meaning: string;
  tiles: string[];
  reveal: string;
}

export type Step = WriteStep | ChoiceStep | OrderStep | TypeStep | SayStep | BuildStep | RecallStep | MatchStep;

export function shuffle<T>(items: readonly T[], random = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const WRONG_CHOICES = 3;

/** The answer and three others in a random order, never two that read the same. */
export function pickOptions(answer: string, others: readonly string[], random = Math.random): string[] {
  const wrong = [...new Set(shuffle(others, random))].filter((other) => other !== answer).slice(0, WRONG_CHOICES);
  return shuffle([answer, ...wrong], random);
}
