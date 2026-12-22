import { readingOf, storyItemId, storyWords, textOf } from "./model";
import { stories } from "./stories";

export interface StoryWordSummary {
  text: string;
  reading: string;
  meaning: string;
}

const byItemId = new Map(stories.flatMap(storyWords).map((w) => [storyItemId(w), w]));

/** Looks up a review item whose id starts with "story:". Safe on the server. */
export function getStoryWord(itemId: string): StoryWordSummary | null {
  const word = byItemId.get(itemId);
  return word ? { text: textOf(word), reading: readingOf(word), meaning: word.meaning } : null;
}
