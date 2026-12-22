import type { SpokenLine } from "@/components/practice/RepeatAfterMe";
import type { StorySentence } from "@/lib/practice/cloze";

/** Story sentences as lines to say. Readings come from the word list of the sentence. */
export const storyLines = (sentences: StorySentence[]): SpokenLine[] =>
  sentences.map((sentence) => ({
    japanese: sentence.tokens.map((t) => t.text).join(""),
    reading: sentence.tokens.map((t) => t.furigana ?? t.text).join(""),
    english: sentence.fullEnglish,
  }));
