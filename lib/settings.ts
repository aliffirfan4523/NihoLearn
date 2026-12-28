/** New letters or words a day that a learner can pick. */
export const DAILY_AMOUNTS = [5, 10, 15] as const;
export type DailyAmount = (typeof DAILY_AMOUNTS)[number];

/**
 * How fast the scripts are taken on. Someone who has picked none gets the order
 * the app had before: steady, without kanji in the daily lesson.
 */
export const STUDY_WAYS = [
  { value: "steady", label: "Steady", text: "Hiragana, then katakana, then kanji", character: "一" },
  { value: "medium", label: "Medium", text: "Hiragana and katakana together, then kanji", character: "二" },
  { value: "hardcore", label: "Hardcore", text: "Hiragana, katakana and kanji all at once", character: "三" },
] as const;
export type StudyWay = (typeof STUDY_WAYS)[number]["value"];
export const readStudyWay = (value: unknown): StudyWay | null => STUDY_WAYS.find((w) => w.value === value)?.value ?? null;

/** Why someone is learning. It picks what Today suggests after the lesson. */
export const PURPOSES = [
  { value: "travel", label: "A trip to Japan", character: "旅", suggestion: { title: "Practise for your trip", text: "Order, pay and ask the way on your street.", href: "/street", action: "Go to the street" } },
  { value: "exam", label: "A Japanese exam", character: "試", suggestion: { title: "Towards your exam", text: "Quiz yourself on JLPT words, kanji, particles and grammar.", href: "/practice", action: "Exam practice" } },
  { value: "fun", label: "Anime, manga and games", character: "楽", suggestion: { title: "Read something", text: "Short stories, with any word a tap away.", href: "/stories", action: "Open stories" } },
  { value: "people", label: "Talking with people", character: "話", suggestion: { title: "Say it out loud", text: "Listen to a conversation and repeat it.", href: "/practice/shadowing", action: "Practise speaking" } },
  { value: "work", label: "Study or work", character: "仕", suggestion: { title: "Keep your level in sight", text: "See the N5 words, kanji and grammar.", href: "/n5", action: "Open N5" } },
] as const;
export type Purpose = (typeof PURPOSES)[number]["value"];
export const readPurpose = (value: unknown): Purpose | null => PURPOSES.find((p) => p.value === value)?.value ?? null;

/** Typed by the learner before their data is deleted. */
export const DELETE_WORD = "delete";

/** For new passwords. Older, shorter ones still work for logging in. */
export const SHORTEST_PASSWORD = 8;
