// Following a whole spoken sentence, with lines taken from the stories.
import { lineAudioText, readingOf, tokensText, isWord, type StoryLevel, type StoryToken } from "@/lib/stories/model";
import { practiceStories, stories } from "@/lib/stories/stories";
import type { DictationSentence } from "./dictation";
import { pickOptions, shuffle, type ChoiceStep } from "./steps";

export const HEARD_LEVELS: StoryLevel[] = ["N5", "N4", "N3", "N2", "N1"];

const inKana = (tokens: StoryToken[]) => tokens.map((t) => (isWord(t) ? readingOf(t) : t)).join("");

/** Every story line by its id, as a sentence to listen to. */
export const storySentences = () =>
  new Map(stories.flatMap((story) => story.lines.map((line, i): [string, DictationSentence] => {
    const id = `${story.id}:${i}`;
    return [id, { id, japanese: tokensText(line.tokens), reading: inKana(line.tokens), translation: line.english, sound: lineAudioText(line) }];
  })));

/** Says the sentence and asks what it meant. */
export function heardStep(sentence: DictationSentence, meanings: string[], random = Math.random): ChoiceStep {
  const { id, japanese, reading, translation } = sentence;
  return {
    type: "choice",
    question: "What did it mean?",
    sound: sentence.sound ?? reading,
    slower: true,
    options: pickOptions(translation, shuffle(meanings, random).filter((meaning) => meaning !== translation), random),
    answer: translation,
    reveal: `${japanese}${reading === japanese ? "" : ` (${reading})`}`,
    save: { kind: "sentence", itemId: id },
  };
}

/** Hear a line at speaking pace, then say what it meant. */
export function sentenceRound(level: StoryLevel, length = 10, random = Math.random): ChoiceStep[] {
  const all = storySentences();
  const lines = practiceStories.filter((story) => story.level === level).flatMap((story) => story.lines.map((_, i) => all.get(`${story.id}:${i}`)!));
  const meanings = [...new Set(lines.map((line) => line.translation))];
  return shuffle(lines, random).slice(0, length).map((line) => heardStep(line, meanings, random));
}
