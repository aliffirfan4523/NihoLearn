// Following a whole spoken sentence, with lines taken from the stories.
import { lineAudioText, readingOf, tokensText, isWord, type StoryLevel, type StoryToken } from "@/lib/stories/model";
import { stories } from "@/lib/stories/stories";
import { pickOptions, shuffle, type ChoiceStep } from "./steps";

export const HEARD_LEVELS: StoryLevel[] = ["N5", "N4", "N3", "N2", "N1"];

const inKana = (tokens: StoryToken[]) => tokens.map((t) => (isWord(t) ? readingOf(t) : t)).join("");

/** Hear a line at speaking pace, then say what it meant. */
export function sentenceRound(level: StoryLevel, length = 10, random = Math.random): ChoiceStep[] {
  const lines = stories.filter((story) => story.level === level).flatMap((story) => story.lines);
  const meanings = [...new Set(lines.map((line) => line.english))];
  return shuffle(lines, random)
    .slice(0, length)
    .map((line): ChoiceStep => {
      const written = tokensText(line.tokens);
      const kana = inKana(line.tokens);
      return {
        type: "choice",
        question: "What did it mean?",
        sound: lineAudioText(line),
        slower: true,
        options: pickOptions(line.english, shuffle(meanings, random).filter((meaning) => meaning !== line.english), random),
        answer: line.english,
        reveal: `${written}${kana === written ? "" : ` (${kana})`}`,
      };
    });
}
