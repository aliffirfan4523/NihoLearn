/**
 * The level a learner has proven with the skip test. It is kept in the existing
 * User.japaneseLevel column; values written before the test existed mean none.
 */
export const LEVELS = ["kana", "N5", "N4", "N3", "N2", "N1"] as const;
export type Level = (typeof LEVELS)[number];

export const levelMark = (level: Level) => `Passed ${level}`;

export const passedLevel = (japaneseLevel: string): Level | null => LEVELS.find((level) => levelMark(level) === japaneseLevel) ?? null;

/** Passed N5 or higher, so the N5 lessons are behind them. */
export const pastN5 = (japaneseLevel: string): boolean => {
  const level = passedLevel(japaneseLevel);
  return level !== null && level !== "kana";
};
