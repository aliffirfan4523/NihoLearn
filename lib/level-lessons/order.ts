// Which levels a learner still has words and kanji to meet in. Pure functions.
import { passedLevel } from "@/lib/level";

/** The levels after the path's stages and the N5 words. */
export const BEYOND = ["N4", "N3", "N2", "N1"] as const;
export type BeyondLevel = (typeof BEYOND)[number];

/**
 * The levels to teach, easiest first. A learner who passed a level starts at the
 * one after it. Everyone else gets here once their N5 lessons run out. After
 * passing N1 there is still the rest of the N1 list.
 */
export function levelsToTeach(japaneseLevel: string): BeyondLevel[] {
  const passed = passedLevel(japaneseLevel);
  const from = BEYOND.findIndex((level) => level === passed) + 1;
  return BEYOND.slice(Math.min(from, BEYOND.length - 1));
}

/** One kanji after this many words, as in the daily lesson on the path. */
const KANJI_EVERY = 4;

/** Words with a kanji after every fourth one. Whichever list runs out, the other carries on. */
export function weave<T>(words: T[], kanji: T[]): T[] {
  const waiting = [...kanji];
  const woven = words.flatMap((word, i) => (i % KANJI_EVERY === KANJI_EVERY - 1 ? [word, ...waiting.splice(0, 1)] : [word]));
  return [...woven, ...waiting];
}
