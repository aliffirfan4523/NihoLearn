/**
 * What the town seen from above and the learner's lessons share. Both can be switched off here.
 */

/** Writing from memory in the town counts towards reviews, for letters the lessons or practice have already started. */
export const TOWN_WRITING_COUNTS = true;
/** Words from the learner's own lessons turn up in the town: for now, on the fish. */
export const LESSON_WORDS_IN_TOWN = true;

/** A letter with a review schedule: what the town calls it, and what the reviews call it. */
export interface StartedLetter { letter: string; kind: "kana" | "kanji"; itemId: string }
/** A lesson word as the town takes it. */
export interface LessonWord { word: string; meaning: string }

/** What the town says after a letter was written from memory. */
export const WROTE = "town25:wrote";
export interface Wrote { type: typeof WROTE; letter: string; correct: boolean }

export const isWrote = (value: unknown): value is Wrote => {
  const message = value as Partial<Wrote> | null;
  return message?.type === WROTE && typeof message.letter === "string" && typeof message.correct === "boolean";
};

/** Only a word written all in kana can go on a fish, and a long one does not fit. */
export const fitsFish = (reading: string) => /^[ぁ-ゖァ-ヺー]{2,6}$/.test(reading);
