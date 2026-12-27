// The parts of reading your own text that the page itself needs.
export const TEXT_LENGTH = 600;

export interface Piece {
  text: string;
  /** In hiragana, when the word is written with kanji. */
  reading?: string;
  /** The dictionary form of a word worth looking up. */
  base?: string;
}

const KANJI = /\p{Script=Han}/u;

/** Parts of a word, each with the small kana that goes over it, if any. */
export function rubyOf(text: string, reading: string): [string, string?][] {
  if (!KANJI.test(text) || text === reading) return [[text]];
  let start = 0;
  while (start < text.length - 1 && text[start] === reading[start] && !KANJI.test(text[start])) start++;
  let end = 0;
  while (end < text.length - start - 1 && text.at(-1 - end) === reading.at(-1 - end) && !KANJI.test(text.at(-1 - end)!)) end++;
  const parts: [string, string?][] = [[text.slice(start, text.length - end), reading.slice(start, reading.length - end)]];
  if (start) parts.unshift([text.slice(0, start)]);
  if (end) parts.push([text.slice(-end)]);
  return parts;
}
