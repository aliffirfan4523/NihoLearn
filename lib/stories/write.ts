import type { StoryLine, StoryQuestion, StoryToken } from "./model";

export const line = (tokens: StoryToken[], english: string, grammar?: [title: string, text: string]): StoryLine => ({
  tokens,
  english,
  ...(grammar && { grammar: { title: grammar[0], text: grammar[1] } }),
});

export const ask = (question: string, options: string[], correctIndex: number, explanation: string): StoryQuestion => ({
  question,
  options,
  correctIndex,
  explanation,
});
