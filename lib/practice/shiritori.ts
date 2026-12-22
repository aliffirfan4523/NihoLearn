// Shiritori: each word starts with the last letter of the one before. Pure functions.
import { romajiToHiragana } from "@/lib/japanese-utils";
import { soundsOf } from "./typing";
import { shuffle } from "./steps";

export interface ChainWord {
  word: string;
  /** In hiragana. */
  reading: string;
  meaning: string;
}

/** Words the learner says before Tama gives up. */
export const WORDS_TO_WIN = 10;
/** Tama leaves at least this many answers when she can. */
const KIND = 3;
const ENOUGH = 5;

const LARGE: Record<string, string> = { ぁ: "あ", ぃ: "い", ぅ: "う", ぇ: "え", ぉ: "お", ゃ: "や", ゅ: "ゆ", ょ: "よ" };
const PLAIN = Object.fromEntries([..."がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ"].map((c, i) => [c, "かきくけこさしすせそたちつてとはひふへほはひふへほ"[i]]));

/** The letter the next word starts with. A long mark is skipped, and small ゃ counts as や. */
export function lastLetter(reading: string): string {
  const last = reading.replace(/ー+$/, "").slice(-1);
  return LARGE[last] ?? last;
}

/** After が, a word may start with が or か. */
export const lettersAfter = (letter: string): string[] => (PLAIN[letter] ? [letter, PLAIN[letter]] : [letter]);

export const follows = (reading: string, letter: string) => lettersAfter(letter).includes(reading[0]);
export const loses = (reading: string) => lastLetter(reading) === "ん";

/** One playable word for each reading of a row in the word list. */
export function toChainWords(rows: { word: string; reading: string; meaning: string }[]): ChainWord[] {
  const seen = new Set<string>();
  return rows.flatMap(({ word, reading, meaning }) => {
    const words = word.split(/;\s*/);
    return reading.split(/;\s*/).flatMap((r, i): ChainWord[] => {
      const sound = soundsOf(r.replace(/\s*\(.*?\)\s*/g, ""));
      // Endings such as ～円 are not words on their own.
      if (/[～〜~]/.test(r + word) || !/^[ぁ-んー]{2,}$/.test(sound) || seen.has(sound)) return [];
      seen.add(sound);
      return [{ word: words[i] ?? words[0], reading: sound, meaning: meaning.replace(/;\s*/g, ", ") }];
    });
  });
}

/** Kana words need no reading beside them. */
export const isKana = ({ word, reading }: ChainWord) => soundsOf(word) === reading;

/** People play with nouns, so Tama does too. The word list does not say what is a noun, but verbs and most adjectives show. */
const nounLike = ({ word, meaning }: ChainWord) => !/^to /.test(meaning) && !/[一-龯ぁ-ん]い$/.test(word);

/** What was typed, as a reading: Latin letters become kana. */
export const typedReading = (typed: string) => soundsOf(romajiToHiragana(typed.normalize("NFKC").trim()));

export const findWord = (typed: string, words: ChainWord[]): ChainWord | undefined =>
  words.find((w) => w.reading === typedReading(typed)) ?? words.find((w) => w.word === typed.trim());

/** Words of higher levels for letters that few beginner nouns start with, such as る, where Tama would be stuck at once. */
export function rareWords(all: ChainWord[], higher: ChainWord[]): ChainWord[] {
  const count = (words: ChainWord[], letter: string) => words.filter((w) => nounLike(w) && !loses(w.reading) && w.reading[0] === letter).length;
  const rare = new Set(all.map((w) => lastLetter(w.reading)).filter((letter) => letter !== "ん" && count(all, letter) < ENOUGH));
  return higher.filter((w) => rare.has(w.reading[0]) && nounLike(w) && !loses(w.reading));
}

const answers = (word: ChainWord, words: ChainWord[], used: ReadonlySet<string>) =>
  words.filter((w) => w.reading !== word.reading && !used.has(w.reading) && !loses(w.reading) && follows(w.reading, lastLetter(word.reading))).length;

/**
 * Tama's next word, or undefined when she has none left. She likes words the
 * learner has met, and never says one that cannot be answered.
 */
export function tamasWord(letter: string | null, known: ChainWord[], all: ChainWord[], used: ReadonlySet<string>, random = Math.random, rare: ChainWord[] = []): ChainWord | undefined {
  const fits = (w: ChainWord) => nounLike(w) && !used.has(w.reading) && !loses(w.reading) && (letter === null || follows(w.reading, letter));
  for (const [pool, least] of [[known, KIND], [all, KIND], [rare, KIND], [[...all, ...rare], 1]] as const) {
    const word = shuffle(pool.filter(fits), random).find((w) => answers(w, all, used) >= least);
    if (word) return word;
  }
  return undefined;
}

/** Up to three words that would do, the ones already met first. */
export function helpWords(letter: string, known: ChainWord[], all: ChainWord[], used: ReadonlySet<string>, random = Math.random): ChainWord[] {
  const fits = (w: ChainWord) => !used.has(w.reading) && !loses(w.reading) && follows(w.reading, letter);
  const met = shuffle(known.filter(fits), random);
  const names = new Set(met.map((w) => w.reading));
  return [...met, ...shuffle(all.filter((w) => fits(w) && !names.has(w.reading)), random)].slice(0, 3);
}
