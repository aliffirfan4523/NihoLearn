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

/** The JLPT level to practise at: the one after the level passed, N5 for everyone else. */
export function studyLevel(japaneseLevel: string): "N5" | "N4" | "N3" | "N2" | "N1" {
  const passed = passedLevel(japaneseLevel);
  if (passed === null || passed === "kana") return "N5";
  const jlpt = ["N5", "N4", "N3", "N2", "N1"] as const;
  return jlpt[Math.min(jlpt.indexOf(passed) + 1, jlpt.length - 1)];
}

/** The higher of two levels. A later test never takes a passed level away. */
export const higherLevel = (a: Level | null, b: Level): Level => (a !== null && LEVELS.indexOf(a) > LEVELS.indexOf(b) ? a : b);

/** The level to try after failing this one, or null when there is none below. */
export const levelBelow = (level: Level): Level | null => LEVELS[LEVELS.indexOf(level) - 1] ?? null;

export const LEVEL_NAMES: Record<Level, { title: string; text: string; character: string }> = {
  kana: { title: "I know kana", text: "Hiragana and katakana", character: "か" },
  N5: { title: "JLPT N5", text: "Kana and first words and kanji", character: "五" },
  N4: { title: "JLPT N4", text: "Everyday basics", character: "四" },
  N3: { title: "JLPT N3", text: "Halfway up", character: "三" },
  N2: { title: "JLPT N2", text: "News and work", character: "二" },
  N1: { title: "JLPT N1", text: "The highest level", character: "一" },
};
