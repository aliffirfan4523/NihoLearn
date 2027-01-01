import { isWord, readingOf, textOf, usageKey, type StoryToken, type StoryWord } from "@/lib/stories/model";

export interface VideoLine {
  /** Seconds into the video. */
  start: number;
  end: number;
  tokens: StoryToken[];
  /** The maker's own English. Empty when they gave none. */
  english: string;
}

export interface VideoSummary {
  id: string;
  level: string;
  title: string;
  maker: string;
  seconds: number;
}

export interface Video extends VideoSummary {
  lines: VideoLine[];
}

export const videoWords = (lines: VideoLine[]): StoryWord[] => lines.flatMap((line) => line.tokens).filter(isWord);

/** Review id for a word with no Vocabulary row. It says which video holds the word's meaning. */
export const videoItemId = (videoId: string, word: StoryWord) => `video:${videoId}:${usageKey(word).replace(/^vocab:/, "")}`;

/** The word behind a "video:" review id, in its dictionary form. */
export function wordInLines(lines: VideoLine[], itemId: string) {
  const word = videoWords(lines).find((w) => itemId.endsWith(`:${usageKey(w).replace(/^vocab:/, "")}`));
  if (!word) return null;
  return { text: word.vocab?.word ?? textOf(word), reading: word.vocab?.reading ?? readingOf(word), meaning: word.meaning };
}

/** The line being said: the last one that has started, or -1 before the first. */
export function lineAt(lines: VideoLine[], time: number) {
  let found = -1;
  while (found + 1 < lines.length && lines[found + 1].start <= time) found++;
  return found;
}

export const minutes = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export const thumbnail = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
