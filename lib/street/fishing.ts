import { kanaToRomaji } from "@/lib/japanese-utils";
import { shuffle } from "@/lib/practice/steps";
import { lettersIn, ROOM_THINGS } from "@/lib/street/rooms";
import { HIRAGANA_SHOPS, KATAKANA_SHOPS } from "@/lib/street/shops";
import { canTrace } from "@/lib/strokes";

/** Fishing from the boat at the seaside: catch a fish by hearing its word, or by writing it. */

export type FishingGame = "hear" | "write";

/** What a fish carries: a word from the houses, or one letter while there are too few words to read. */
export interface Bait { word: string; romaji: string; meaning: string; letter?: boolean; lesson?: boolean }

export const HEAR_TURNS = 5;
export const WRITE_TURNS = 3;
const FISH = 3;
/** Fewer readable words than this and the same ones would come round again and again. */
const ENOUGH_TO_HEAR = 6;
const LONGEST_TO_WRITE = 3;
const FIRST_ROW = [..."あいうえお"];

const SHOPS = [...HIRAGANA_SHOPS, ...KATAKANA_SHOPS];
const WORDS: Bait[] = SHOPS.flatMap(({ id }) => ROOM_THINGS[id].map(({ word, romaji, meaning }) => ({ word, romaji, meaning })));

const letter = (word: string): Bait => ({ word, romaji: kanaToRomaji(word), meaning: "", letter: true });
const readable = (known: ReadonlySet<string>) => WORDS.filter(({ word }) => [...word].length > 1 && lettersIn(word).every((l) => known.has(l)));
/** The letters learned so far, made up with the first row for someone who has only just begun. */
function letters(known: ReadonlySet<string>, least: number): Bait[] {
  const own = SHOPS.flatMap((shop) => shop.letters).filter((l) => known.has(l));
  const extra = own.length >= least ? [] : FIRST_ROW.filter((l) => !known.has(l));
  return [...own, ...extra].map(letter);
}

export interface Cast { bait: Bait; /** The fish in the water, one of them the right one. */ fish: Bait[] }

/** “Extra” words, such as those from a learner's lessons, take about half the turns of a round. */
function mix(extra: Bait[], usual: Bait[], turns: number, random: () => number) {
  const first = shuffle(extra, random).slice(0, Math.ceil(turns / 2));
  const rest = shuffle(usual, random).filter(({ word }) => !first.some((bait) => bait.word === word));
  return shuffle([...first, ...rest.slice(0, turns - first.length)], random);
}

export function hearRound(known: ReadonlySet<string>, random = Math.random, extra: Bait[] = []): Cast[] {
  const words = readable(known);
  const usual = words.length >= ENOUGH_TO_HEAR ? words : letters(known, HEAR_TURNS);
  const casts = extra.length ? mix(extra, usual, HEAR_TURNS, random) : shuffle(usual, random).slice(0, HEAR_TURNS);
  const pool = [...usual, ...extra.filter(({ word }) => !usual.some((bait) => bait.word === word))];
  return casts.map((bait) => {
    // Two fish never say the same: か and カ sound alike.
    const others: Bait[] = [];
    // Words of the same length first, so the length alone does not give it away.
    const near = shuffle(pool, random).sort((a, b) => Math.abs(a.word.length - bait.word.length) - Math.abs(b.word.length - bait.word.length));
    for (const other of near) {
      if (others.length === FISH - 1) break;
      if ([bait, ...others].every((taken) => taken.romaji !== other.romaji)) others.push(other);
    }
    return { bait, fish: shuffle([bait, ...others], random) };
  });
}

export function writeRound(known: ReadonlySet<string>, random = Math.random, extra: Bait[] = []): Bait[] {
  const words = readable(known).filter(({ word }) => [...word].length <= LONGEST_TO_WRITE && [...word].every(canTrace));
  const pool = words.length >= WRITE_TURNS ? words : letters(known, WRITE_TURNS);
  // Writing is from memory, so a word is only asked once every letter of it is known.
  const own = extra.filter(({ word }) => [...word].length <= LONGEST_TO_WRITE && [...word].every((l) => known.has(l) && canTrace(l)));
  return own.length ? mix(own, pool, WRITE_TURNS, random) : shuffle(pool, random).slice(0, WRITE_TURNS);
}

/** What comes out of the water. The names are only shown, never needed to play. */
export const CREATURES = [
  { japanese: "たい", romaji: "tai", english: "sea bream", colour: "#E8776E" },
  { japanese: "あじ", romaji: "aji", english: "horse mackerel", colour: "#A9B8DC" },
  { japanese: "さば", romaji: "saba", english: "mackerel", colour: "#6E8FD0" },
  { japanese: "いわし", romaji: "iwashi", english: "sardine", colour: "#C9D6F2" },
  { japanese: "さけ", romaji: "sake", english: "salmon", colour: "#FF9F86" },
  { japanese: "まぐろ", romaji: "maguro", english: "tuna", colour: "#4F5F93" },
  { japanese: "ふぐ", romaji: "fugu", english: "pufferfish", colour: "#FFC64A" },
] as const;
export type Creature = (typeof CREATURES)[number];
export const creature = (random = Math.random): Creature => CREATURES[Math.floor(random() * CREATURES.length)];
