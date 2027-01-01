// What a dictation round asks: the stored sentences and short lines from the stories.
import { isWord, lineAudioText, readingOf, tokensText, type StoryLevel } from "@/lib/stories/model";
import { practiceStories } from "@/lib/stories/stories";
import { shuffle } from "./steps";

export interface DictationSentence {
  id: string;
  japanese: string;
  reading: string;
  translation: string;
  /** What the voice was recorded under, where it is not the reading. */
  sound?: string;
}

/** The most kana a line may have and still be held in the head. Higher levels have longer lines. */
const LONGEST: Record<StoryLevel, number> = { N5: 25, N4: 25, N3: 30, N2: 35, N1: 40 };

function storyLines(level: StoryLevel): DictationSentence[] {
  return practiceStories
    .filter((story) => story.level === level)
    .flatMap((story) =>
      story.lines.map((line, i) => ({
        id: `${story.id}:${i}`,
        japanese: tokensText(line.tokens),
        reading: line.tokens.map((t) => (isWord(t) ? readingOf(t) : t)).join(""),
        translation: line.english,
        sound: lineAudioText(line),
      }))
    )
    .filter((s) => s.reading.replace(/[\s。、「」？！?!]/g, "").length <= LONGEST[level]);
}

export function dictationRound(level: StoryLevel, stored: DictationSentence[], length = 10, random = Math.random): DictationSentence[] {
  const all = [...stored, ...storyLines(level)];
  const once = [...new Map(all.map((s) => [s.japanese.replace(/\s/g, ""), s])).values()];
  return shuffle(once, random).slice(0, length);
}
