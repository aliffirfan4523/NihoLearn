import { kanaToRomaji } from "@/lib/japanese-utils";

export type StoryLevel = "N5" | "N4" | "N3" | "N2" | "N1";

/** One kanji with the kana it takes in this word, and what it means here. */
export interface KanjiPart {
  kanji: string;
  kana: string;
  meaning: string;
}

export interface StoryWord {
  /** Kana stays a string; each kanji carries its own reading. */
  parts: (string | KanjiPart)[];
  meaning: string;
  kind: "word" | "particle" | "name";
  /** The matching row in the Vocabulary table, by its dictionary form. */
  vocab?: { word: string; reading: string };
  /** Tells apart words that look the same, such as に for time and に for place. */
  id?: string;
  /** How this form relates to the dictionary form, or a spelling remark. */
  note?: string;
}

/** Punctuation and spaces are plain strings; everything else can be tapped. */
export type StoryToken = string | StoryWord;

export interface StoryLine {
  tokens: StoryToken[];
  english: string;
  /** Written ahead of time, only where the grammar is new. */
  grammar?: { title: string; text: string };
  /** On the first line of each part of a story with a song: its heading, and the second of the song where it starts. */
  part?: { title: string; at: number };
}

export interface StoryQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Story {
  id: string;
  level: StoryLevel;
  title: StoryToken[];
  titleEnglish: string;
  description: string;
  /** The fluent reader who checked every reading and meaning, or null until then. */
  checkedBy: string | null;
  /** The song this story was written for. It plays while the story is read: public/music/<file>.mp3, its cover beside it. */
  song?: { file: string; seconds: number };
  /** Said before the story starts, when it deals with something hard to read. */
  note?: string;
  lines: StoryLine[];
  questions: StoryQuestion[];
}

/** Lines that belong together: one part of the song, or the whole of a story without one. */
export interface Chapter {
  /** Counted from 0, for keys. */
  index: number;
  title?: string;
  /** Seconds of the song, from its start to the start of the next one. */
  at: number;
  until: number;
  /** The index of its first line in the story. */
  first: number;
  lines: StoryLine[];
}

/** 75 seconds as 1:15. */
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export function chaptersOf(story: Story): Chapter[] {
  const chapters: Chapter[] = [];
  story.lines.forEach((line, i) => {
    const last = chapters.at(-1);
    if (last && !line.part) return last.lines.push(line);
    if (last) last.until = line.part!.at;
    chapters.push({ index: chapters.length, title: line.part?.title, at: line.part?.at ?? 0, until: story.song?.seconds ?? Infinity, first: i, lines: [line] });
  });
  return chapters;
}

export const isWord = (token: StoryToken): token is StoryWord => typeof token !== "string";

export const textOf = (word: StoryWord) =>
  word.parts.map((p) => (typeof p === "string" ? p : p.kanji)).join("");

export const readingOf = (word: StoryWord) =>
  word.parts.map((p) => (typeof p === "string" ? p : p.kana)).join("");

export const tokensText = (tokens: StoryToken[]) =>
  tokens.map((t) => (isWord(t) ? textOf(t) : t)).join("");

// Particles whose sound differs from their spelling.
const PARTICLE_SOUND: Record<string, string> = { は: "wa", へ: "e", を: "o", には: "niwa", では: "dewa" };

// Words that end in one of those particles.
const WORD_SOUND: Record<string, string> = { こんにちは: "konnichiwa", こんばんは: "konbanwa", まずは: "mazuwa" };

export function romajiOf(word: StoryWord): string {
  const reading = readingOf(word);
  if (word.kind === "particle" && PARTICLE_SOUND[reading]) return PARTICLE_SOUND[reading];
  if (WORD_SOUND[reading]) return WORD_SOUND[reading];
  return kanaToRomaji(reading.replace(/([んン])(?=[あいうえおやゆよアイウエオヤユヨ])/g, "$1'")).replace(
    /([aiueo])-/g,
    "$1$1"
  );
}

/** Small kana for each piece of a word, only where the learner needs it. */
export function rubyFor(word: StoryWord, knownKanji: ReadonlySet<string>) {
  return word.parts.map((p) =>
    typeof p === "string"
      ? { base: p, ruby: null }
      : { base: p.kanji, ruby: [...p.kanji].every((c) => knownKanji.has(c)) ? null : p.kana }
  );
}

/** Text for the voice. Spaces are only there to help the eye. */
export const lineAudioText = (line: StoryLine) => tokensText(line.tokens).replace(/\s+/g, "");

/** Review id for a word with no Vocabulary row. */
export const storyItemId = (word: StoryWord) => `story:${word.id ?? textOf(word)}`;

/** Same key wherever the same dictionary word appears. */
export const usageKey = (word: StoryWord) =>
  word.vocab ? `vocab:${word.vocab.word}|${word.vocab.reading}` : storyItemId(word);

/** Every tappable word in the title and lines, in reading order. */
export const storyWords = (story: Story): StoryWord[] =>
  [story.title, ...story.lines.map((l) => l.tokens)].flat().filter(isWord);

/** Words the learner has not met, once each. Particles and names don't count. */
export function newWords(story: Story, met: ReadonlySet<string>): StoryWord[] {
  const seen = new Set(met);
  return storyWords(story).filter((w) => {
    const key = usageKey(w);
    if (w.kind !== "word" || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
