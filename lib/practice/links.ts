import { formatLevel, jlptLevels, type JlptLevelSlug } from "@/lib/routes";
import { pastN5, studyLevel } from "@/lib/level";

export type Query = string | string[] | undefined;

/** Reads one choice from the address, or the first choice when it is missing or unknown. */
export function pick<T extends string>(value: Query, choices: readonly T[]): T {
  return choices.find((choice) => choice === value) ?? choices[0];
}

export const pickLevel = (value: Query): JlptLevelSlug => pick(value, jlptLevels);

export const SENTENCE_LEVELS = ["everyday", "n5", "n4", "n3"] as const;
export type SentenceLevel = (typeof SENTENCE_LEVELS)[number];
/** Where Particles and Sentence order open: everyday sentences, or past N5 the learner's level, up to the highest there is. */
export const sentenceHome = (japaneseLevel: string): SentenceLevel =>
  !pastN5(japaneseLevel) ? "everyday" : studyLevel(japaneseLevel) === "N4" ? "n4" : "n3";
export const sentenceLevelName = (level: SentenceLevel) => (level === "everyday" ? "Everyday" : (formatLevel(level) as "N5" | "N4" | "N3"));
