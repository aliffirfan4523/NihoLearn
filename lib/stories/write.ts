import type { StoryLine, StoryQuestion, StoryToken } from "./model";

export const line = (tokens: StoryToken[], english: string, grammar?: [title: string, text: string]): StoryLine => ({
  tokens,
  english,
  ...(grammar && { grammar: { title: grammar[0], text: grammar[1] } }),
});

/** Opens a part of a story that has a song: its heading, the second of the song where it starts, and its first line. */
export const part = (title: string, at: number, first: StoryLine): StoryLine => ({ ...first, part: { title, at } });

export const ask = (question: string, options: string[], correctIndex: number, explanation: string): StoryQuestion => ({
  question,
  options,
  correctIndex,
  explanation,
});
