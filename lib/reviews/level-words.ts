// The word of the day past N5: a word from the app's own stories at that level, with the line it is in.
import { kanaToRomaji } from "@/lib/japanese-utils";
import { isWord, readingOf, textOf, tokensText, type KanjiPart, type StoryLevel } from "@/lib/stories/model";
import { practiceStories } from "@/lib/stories/stories";
import type { DailyWord } from "./word-of-the-day";

/** A level with fewer story words than this borrows from the level below. */
const ENOUGH = 14;
const BELOW: Partial<Record<StoryLevel, StoryLevel>> = { N3: "N4", N2: "N3", N1: "N2" };

export interface LevelWord extends DailyWord {
  level: StoryLevel;
}

function storyWords(level: StoryLevel): LevelWord[] {
  const found = new Map<string, LevelWord>();
  for (const story of practiceStories.filter((s) => s.level === level)) {
    for (const line of story.lines) {
      for (const token of line.tokens) {
        // Words with kanji only, in the form the word list has them.
        if (!isWord(token) || token.kind !== "word" || !token.vocab) continue;
        const word = textOf(token);
        const kanji = token.parts.filter((p): p is KanjiPart => typeof p !== "string");
        if (kanji.length === 0 || word !== token.vocab.word || found.has(word)) continue;
        const reading = readingOf(token);
        found.set(word, {
          level,
          word,
          reading,
          romaji: kanaToRomaji(reading),
          meaning: token.meaning,
          hint: kanji.map((p) => `${p.kanji} is “${p.meaning}” (${p.kana})`).join(", and ") + ".",
          sentence: tokensText(line.tokens),
          sentenceReading: line.tokens.map((t) => (isWord(t) ? readingOf(t) : t)).join(""),
          translation: line.english,
        });
      }
    }
  }
  return [...found.values()];
}

export function levelWords(level: StoryLevel): LevelWord[] {
  const own = storyWords(level);
  const below = BELOW[level];
  return own.length >= ENOUGH || !below ? own : [...own, ...storyWords(below)];
}
