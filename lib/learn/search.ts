// Word search: what it looks for, and what was most likely meant comes first.
import { romajiToHiragana } from "@/lib/japanese-utils";

type Word = { word: string; reading: string; meaning: string };

const parts = (list: string) => list.split(/[;,]\s*/);
/** As typed, without the signs a pattern would read as its own. */
const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The kana a search typed in Latin letters spells, as hiragana and katakana. Nothing when it spells none. */
export function kanaSpelt(search: string): string[] {
  const typed = search.trim().toLowerCase();
  // One letter would match half the dictionary.
  if (typed.length < 2 || !/^[a-z]+$/.test(typed)) return [];
  const hiragana = romajiToHiragana(typed);
  if (!/^[ぁ-ん]+$/.test(hiragana)) return [];
  return [hiragana, hiragana.replace(/./g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60))];
}

/**
 * English is looked for where a word begins: "eat" finds eating, not weather or theater.
 * Anything else may stand anywhere.
 */
function meaningHas(search: string) {
  const meaning = (filter: { contains: string } | { startsWith: string }) => ({ meaning: { ...filter, mode: "insensitive" as const } });
  if (!/^[a-z]/i.test(search)) return [meaning({ contains: search })];
  return [meaning({ startsWith: search }), ...[" ", "(", "-", "/", ";", ",", "\"", "'"].map((before) => meaning({ contains: before + search }))];
}

/** The words a search finds: by the word, its reading in kana or Latin letters, or its meaning. */
export function searchWhere(search: string) {
  return {
    OR: [
      { word: { contains: search } },
      { reading: { contains: search } },
      ...meaningHas(search),
      ...kanaSpelt(search).flatMap((kana) => [{ word: { contains: kana } }, { reading: { contains: kana } }]),
    ],
  };
}

/** Lowest is best: the word itself, then what it means, then a part of either. */
function rank(row: Word, query: string, whole: RegExp, spelt: string[]) {
  const sounds = [...parts(row.word), ...parts(row.reading)];
  if (parts(row.word).includes(query) || parts(row.reading).includes(query)) return 0;
  // "eat" is what 食べる means: "to eat".
  if (parts(row.meaning.toLowerCase()).some((meant) => meant === query || meant === `to ${query}`)) return 1;
  // After the meaning, so that "me" is still "I, me" before it is め.
  if (spelt.some((kana) => sounds.includes(kana))) return 2;
  if (whole.test(row.meaning)) return 3;
  if ([query, ...spelt].some((text) => row.word.startsWith(text) || row.reading.startsWith(text))) return 4;
  return 5;
}

export function bestFirst<T extends Word>(rows: T[], search: string): T[] {
  const query = search.trim().toLowerCase();
  const whole = new RegExp(`(^|[^a-z])${escaped(query)}($|[^a-z])`, "i");
  const spelt = kanaSpelt(query);
  const ranked = new Map(rows.map((row) => [row, rank(row, query, whole, spelt)]));
  // Sorting keeps the order of equals.
  return [...rows].sort((a, b) => ranked.get(a)! - ranked.get(b)!);
}

const inKatakana = (text: string) => text.replace(/[ぁ-ん]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
const inHiragana = (text: string) => text.replace(/[ァ-ン]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

/** The kanji a search finds: the character, a word of its meaning, or a reading in either kana or Latin letters. */
export function kanjiSearchWhere(search: string) {
  const readings = [...new Set([search, inKatakana(search), inHiragana(search), ...kanaSpelt(search)])];
  return {
    OR: [
      { character: { in: [...search] } },
      ...meaningHas(search),
      // The column holds a JSON list, so the quotes make it a whole reading.
      ...readings.flatMap((reading) => [{ onyomi: { contains: `"${reading}"` } }, { kunyomi: { contains: `"${reading}"` } }]),
    ],
  };
}

/** A kanji that means exactly what was typed comes before one that only has it among other words. */
export function exactFirst<T extends { meaning: string }>(rows: T[], search: string): T[] {
  const query = search.trim().toLowerCase();
  const exact = (row: T) => (parts(row.meaning.toLowerCase()).includes(query) ? 0 : 1);
  return [...rows].sort((a, b) => exact(a) - exact(b));
}
