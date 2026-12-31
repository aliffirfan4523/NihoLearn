// The six ways to learn a letter. Writing is one; the other five are built here. Pure functions.
import { kanaToRomaji } from "@/lib/japanese-utils";
import { lookAlikesOf } from "@/lib/learn/look-alikes";
import { kanaRound, type QuizKana } from "@/lib/practice/kana";
import { meanTheSame } from "@/lib/practice/meaning";
import { kanjiMeaningStep, lookAlikeStep } from "@/lib/practice/words";
import { pickOptions, shuffle, type BuildStep, type ChoiceStep, type MatchStep, type SayStep, type TypeStep } from "@/lib/practice/steps";

export type Way = "write" | "read" | "listen" | "say" | "apart" | "word";

export const WAYS: { way: Way; name: string; detail: string }[] = [
  { way: "write", name: "Write", detail: "Trace it, then write it from memory" },
  { way: "read", name: "Read", detail: "See the letter, type its sound" },
  { way: "listen", name: "Listen", detail: "Hear it, pick the letter" },
  { way: "say", name: "Say it", detail: "Read it aloud, then compare" },
  { way: "apart", name: "Tell apart", detail: "Letters that look alike" },
  { way: "word", name: "Build a word", detail: "Use the letters in real words" },
];

export interface KanaWord {
  reading: string;
  meaning: string;
}

/** Letters that learners mix up, by shape. */
export const LOOK_ALIKES = [
  "あお", "いり", "うら", "きさち", "こに", "たな", "ぬめ", "ねれわ", "るろ", "はほまよ",
  "アマ", "ウワフ", "クタケ", "コユヨ", "シツ", "ソンリ", "スヌ", "チテ", "ナメ", "ルレ", "オホ",
].map((group) => [...group]);

const partnersOf = (character: string) => LOOK_ALIKES.find((g) => g.includes(character))?.filter((c) => c !== character) ?? [];

const fact = (k: QuizKana) => `${k.character} is ${k.romaji}.`;

export const readSteps = (letters: QuizKana[], random = Math.random): TypeStep[] =>
  shuffle(letters, random).map((k) => ({ type: "type", character: k.character, romaji: k.romaji, reveal: fact(k) }));

export const saySteps = (letters: QuizKana[], random = Math.random): SayStep[] =>
  shuffle(letters, random).map((k) => ({ type: "say", character: k.character, romaji: k.romaji, reveal: fact(k) }));

export const listenSteps = (letters: QuizKana[], all: QuizKana[], random = Math.random): ChoiceStep[] =>
  kanaRound(letters, all, "listen", letters.length, random);

/** Each letter that has a look-alike, asked against them; the look-alikes are asked too. */
export function apartSteps(letters: QuizKana[], all: QuizKana[], random = Math.random): ChoiceStep[] {
  const byCharacter = new Map(all.map((k) => [k.character, k]));
  const asked = new Set<string>();
  for (const k of letters) {
    if (!partnersOf(k.character).length) continue;
    for (const c of [k.character, ...partnersOf(k.character)]) if (byCharacter.has(c)) asked.add(c);
  }
  return shuffle([...asked], random).map((character): ChoiceStep => {
    const k = byCharacter.get(character)!;
    const near = partnersOf(character);
    // Only two or three letters share a shape, so others of the same script fill the four choices.
    const rest = shuffle(all.filter((o) => o.type === k.type && o.character !== character && !near.includes(o.character) && o.romaji !== k.romaji), random);
    const others = [...near, ...rest.slice(0, Math.max(0, 3 - near.length)).map((o) => o.character)];
    return {
      type: "choice",
      question: `Which one is ${k.romaji}?`,
      options: pickOptions(character, others, random),
      optionsAreJapanese: true,
      answer: character,
      reveal: [k, ...near.flatMap((c) => byCharacter.get(c) ?? [])].map(fact).join(" "),
    };
  });
}

const WORD_TILES = 6;

/** A word is built by ear, so a spare tile must not sound like one that belongs in it. */
const SAME_SOUND: Record<string, string> = { を: "お", ぢ: "じ", づ: "ず" };
const soundOf = (character: string) => SAME_SOUND[character] ?? character;

/** The long mark is read with katakana, and has no lesson of its own. */
const LONG_MARK = "ー";

/** The characters a learner can read, given the letters they have reached. */
function readable(reached: QuizKana[]): Set<string> {
  const known = new Set(reached.map((k) => k.character));
  if (reached.some((k) => k.type === "katakana")) known.add(LONG_MARK);
  return known;
}

/**
 * Words made of nothing the learner has not reached, using at least one of `letters`.
 * Those that also use an older letter come first, so new and old are read together.
 */
export function wordsWith(letters: QuizKana[], reached: QuizKana[], words: KanaWord[], longest = 4, random = Math.random): KanaWord[] {
  const known = readable(reached);
  const wanted = new Set(letters.map((k) => k.character));
  const fits = words.filter((w) => {
    const parts = [...w.reading];
    return parts.length >= 2 && parts.length <= longest && parts.every((c) => known.has(c)) && parts.some((c) => wanted.has(c));
  });
  const mixed = (w: KanaWord) => [...w.reading].some((c) => c !== LONG_MARK && !wanted.has(c));
  return shuffle(fits, random).sort((a, b) => Number(mixed(b)) - Number(mixed(a)));
}

const wordFact = (w: KanaWord) => `${w.reading} (${kanaToRomaji(w.reading)}): ${w.meaning}.`;

function buildStep(word: KanaWord, spares: Set<string>, random: () => number): BuildStep {
  const parts = [...word.reading];
  const heard = new Set(parts.map(soundOf));
  const spare = shuffle([...spares].filter((c) => !heard.has(soundOf(c))), random).slice(0, Math.max(1, WORD_TILES - parts.length));
  return { type: "build", answer: word.reading, meaning: word.meaning, tiles: shuffle([...parts, ...spare], random), reveal: `${word.reading}: ${word.meaning}.` };
}

/** Words to build from tiles. `reached` is every letter the learner can read, these ones included. */
export function buildSteps(letters: QuizKana[], reached: QuizKana[], words: KanaWord[], count: number, random = Math.random): BuildStep[] {
  const known = readable(reached);
  return wordsWith(letters, reached, words, 4, random).slice(0, count).map((word) => buildStep(word, known, random));
}

/** Read a whole word and type how it sounds. */
export const readWordStep = (word: KanaWord): TypeStep => ({
  type: "type",
  character: word.reading,
  romaji: kanaToRomaji(word.reading),
  isWord: true,
  reveal: wordFact(word),
});

const MOST_PAIRS = 5;
const FEWEST_PAIRS = 3;

/** Up to five pairs to join, never two that could be swapped. Nothing when fewer than three are left. */
export function matchStep(pairs: MatchStep["pairs"], random = Math.random): MatchStep | undefined {
  const chosen: MatchStep["pairs"] = [];
  for (const pair of shuffle(pairs, random)) {
    if (chosen.length === MOST_PAIRS) break;
    if (!chosen.some((c) => c.japanese === pair.japanese || c.latin === pair.latin || meanTheSame(c.latin, pair.latin))) chosen.push(pair);
  }
  if (chosen.length < FEWEST_PAIRS) return undefined;
  return {
    type: "match",
    pairs: chosen,
    order: shuffle(chosen.map((c) => c.latin), random),
    reveal: chosen.map((c) => `${c.japanese} is ${c.latin}.`).join(" "),
  };
}

export interface Drill {
  /** The letter or word the lesson counts this question under. */
  itemId: string;
  step: TypeStep | SayStep | BuildStep | ChoiceStep | MatchStep;
}

type LessonLetter = QuizKana & { itemId: string };
export interface LessonWord {
  itemId: string;
  text: string;
  reading: string;
  meaning: string;
}

const itemFor = (letters: LessonLetter[], text: string) => (letters.find((l) => text.includes(l.character)) ?? letters[0]).itemId;

/**
 * The mixed practice between tracing new letters and writing them from memory: the letters are matched
 * with their sounds, each is read, heard or said, then one look-alike and a few real words.
 */
export function lessonDrills(letters: LessonLetter[], all: QuizKana[], reached: QuizKana[], words: KanaWord[], random = Math.random): Drill[] {
  if (!letters.length) return [];
  const order = shuffle(letters, random);
  const match = matchStep(letters.map((k) => ({ japanese: k.character, latin: k.romaji })), random);
  const listen = (k: LessonLetter) => listenSteps([k], letters.length >= 4 ? letters : all.filter((o) => o.type === k.type), random)[0];
  const ways = [(k: LessonLetter) => readSteps([k], random)[0], listen, (k: LessonLetter) => saySteps([k], random)[0]];
  const each = order.flatMap((k, i): Drill[] =>
    // A lesson too short to match its letters asks each of them twice.
    (match ? [ways[i % ways.length]] : [ways[0], listen]).map((ask) => ({ itemId: k.itemId, step: ask(k) })),
  );
  // Only letters already met are set against each other.
  const apart = apartSteps(letters, reached, random).find((s) => letters.some((l) => l.character === s.answer));
  const [first, second, third] = wordsWith(letters, reached, words, 4, random);
  const known = readable(reached);
  const reading = [first, second].filter(Boolean).map(readWordStep);
  const built = third ?? first;
  return [
    ...(match ? [{ itemId: order[0].itemId, step: match }] : []),
    ...each,
    ...(apart ? [{ itemId: itemFor(letters, apart.answer), step: apart }] : []),
    ...reading.map((step) => ({ itemId: itemFor(letters, step.character), step })),
    ...(built ? [{ itemId: itemFor(letters, built.reading), step: buildStep(built, known, random) }] : []),
  ];
}

function meaningStep(word: LessonWord, others: LessonWord[] | KanaWord[], random: () => number): ChoiceStep {
  const wrong = others.filter((o) => !meanTheSame(o.meaning, word.meaning)).map((o) => o.meaning);
  return {
    type: "choice",
    question: "What does it mean?",
    text: word.text,
    clue: word.reading === word.text ? undefined : word.reading,
    options: pickOptions(word.meaning, wrong, random),
    answer: word.meaning,
    reveal: `${word.reading}: ${word.meaning}.`,
  };
}

const isKatakana = (text: string) => /[ァ-ヶ]/.test(text);

/**
 * Wrong words of the same script and much the same length, so the whole word has to be heard.
 * Words the learner can read come first: the lesson's own, then those from their letters.
 */
function hearWordStep(word: LessonWord, own: LessonWord[], reached: QuizKana[], words: KanaWord[], random: () => number): ChoiceStep {
  const known = readable(reached);
  const near = (list: { reading: string }[]) =>
    shuffle(list.map((o) => o.reading).filter((r) => r !== word.reading && isKatakana(r) === isKatakana(word.reading) && Math.abs(r.length - word.reading.length) <= 1), random);
  const readableOnes = words.filter((w) => [...w.reading].every((c) => known.has(c)));
  const wrong = [...new Set([...near([...own, ...readableOnes]), ...near(words)])].slice(0, 3);
  return {
    type: "choice",
    question: "Which word did you hear?",
    sound: word.reading,
    options: pickOptions(word.reading, wrong, random),
    optionsAreJapanese: true,
    answer: word.reading,
    reveal: `${word.reading}: ${word.meaning}.`,
  };
}

/** A word that can be put together from tiles: kana only, and not too long for a phone. */
const buildable = (w: LessonWord) => /^[ぁ-ゖァ-ヶー]{2,6}$/.test(w.reading);

/** Spare tiles of the word's own script, from the letters reached and, failing that, the lesson's words. */
function sparesFor(word: LessonWord, own: LessonWord[], reached: QuizKana[]): Set<string> {
  const same = (c: string) => /[ぁ-ゖァ-ヶ]/.test(c) && isKatakana(c) === isKatakana(word.reading);
  const known = reached.map((k) => k.character).filter(same);
  const heard = new Set([...word.reading].map(soundOf));
  if (known.filter((c) => !heard.has(soundOf(c))).length >= 3) return new Set(known);
  return new Set([...known, ...own.flatMap((w) => [...w.reading]).filter(same)]);
}

/** Practice for new words before they are asked for: match, then hear or read each, then build two. */
export function wordDrills(fresh: LessonWord[], reached: QuizKana[], pool: KanaWord[], random = Math.random): Drill[] {
  if (!fresh.length) return [];
  const match = matchStep(fresh.map((w) => ({ japanese: w.text, latin: w.meaning })), random);
  const each = shuffle(fresh, random).map((word, i): Drill => ({
    itemId: word.itemId,
    step: i % 2 === 0 ? meaningStep(word, pool, random) : hearWordStep(word, fresh, reached, pool, random),
  }));
  const built = shuffle(fresh.filter(buildable), random).slice(0, 2);
  return [
    ...(match ? [{ itemId: fresh[0].itemId, step: match }] : []),
    ...each,
    ...built.map((word) => ({ itemId: word.itemId, step: buildStep(word, sparesFor(word, fresh, reached), random) })),
  ];
}

export interface LessonKanji {
  itemId: string;
  character: string;
  meaning: string;
  /** As the card shows it: "ひと(つ)、イチ". May be empty. */
  reading: string;
}

/** The first reading on a card, without its dots and brackets, so it can be read out. */
export const spoken = (reading: string) => reading.split("、")[0].replace(/[().・-]/g, "");

const kanjiPairs = (kanji: LessonKanji[]) => kanji.map((k) => ({ japanese: k.character, latin: k.meaning, say: spoken(k.reading) || undefined }));

/** The kanji for a meaning, picked from those that look like it, filled up from the level's list. */
function whichKanjiStep(kanji: LessonKanji, pool: LessonKanji[], random: () => number): ChoiceStep {
  const near = new Set(lookAlikesOf(kanji.character));
  return lookAlikeStep(kanji, pool.filter((o) => near.has(o.character)), pool, random);
}

function kanjiReadingStep(kanji: LessonKanji, pool: LessonKanji[], random: () => number): ChoiceStep {
  const wrong = pool.filter((o) => o.reading && o.character !== kanji.character && o.reading !== kanji.reading).map((o) => o.reading);
  return {
    type: "choice",
    question: "How do you read it?",
    text: kanji.character,
    options: pickOptions(kanji.reading, wrong, random),
    optionsAreJapanese: true,
    answer: kanji.reading,
    reveal: `${kanji.character} (${kanji.reading}) means ${kanji.meaning}.`,
  };
}

const meaningOfKanji = (kanji: LessonKanji, pool: LessonKanji[], random: () => number) => kanjiMeaningStep(kanji, pool, random);

/**
 * Practice for new kanji before they are written from memory: match them with their meanings, ask each
 * one way or the other, then two readings. `pool` is the list the wrong answers come from.
 */
export function kanjiDrills(fresh: LessonKanji[], pool: LessonKanji[], random = Math.random): Drill[] {
  if (!fresh.length) return [];
  const match = matchStep(kanjiPairs(fresh), random);
  const each = shuffle(fresh, random).map((k, i): Drill => ({
    itemId: k.itemId,
    step: i % 2 === 0 ? meaningOfKanji(k, pool, random) : whichKanjiStep(k, pool, random),
  }));
  const readings = shuffle(fresh.filter((k) => k.reading), random).slice(0, 2);
  return [
    ...(match ? [{ itemId: fresh[0].itemId, step: match }] : []),
    ...each,
    ...readings.map((k) => ({ itemId: k.itemId, step: kanjiReadingStep(k, pool, random) })),
  ];
}

const MOST_AFTER = 4;

/**
 * A few questions after the reviews, so a day with nothing new is more than writing and cards:
 * the letters and words just reviewed, matched and then used.
 */
export function reviewDrills(
  letters: LessonLetter[],
  reviewed: LessonWord[],
  reached: QuizKana[],
  words: KanaWord[],
  random = Math.random,
  kanji: LessonKanji[] = [],
  kanjiPool: LessonKanji[] = [],
): Drill[] {
  const drills: Drill[] = [];
  if (kanji.length) {
    const match = matchStep(kanjiPairs(kanji), random);
    const [first] = shuffle(kanji, random);
    if (match) drills.push({ itemId: kanji[0].itemId, step: match });
    drills.push({ itemId: first.itemId, step: whichKanjiStep(first, kanjiPool, random) });
  }
  if (reviewed.length) {
    const match = matchStep(reviewed.map((w) => ({ japanese: w.text, latin: w.meaning })), random);
    const [heard] = shuffle(reviewed, random);
    if (match) drills.push({ itemId: reviewed[0].itemId, step: match });
    drills.push({ itemId: heard.itemId, step: hearWordStep(heard, reviewed, reached, words, random) });
  }
  if (letters.length) {
    const [read, built] = wordsWith(letters, reached, words, 4, random);
    const match = matchStep(letters.map((k) => ({ japanese: k.character, latin: k.romaji })), random);
    if (match) drills.push({ itemId: letters[0].itemId, step: match });
    if (read) drills.push({ itemId: itemFor(letters, read.reading), step: readWordStep(read) });
    if (built) drills.push({ itemId: itemFor(letters, built.reading), step: buildStep(built, readable(reached), random) });
  }
  return drills.slice(0, MOST_AFTER);
}

const TEST_WORDS = 10;

/** Ten real words from the letters reached, half of them or more using the newest ones. */
export function wordTest(recent: QuizKana[], reached: QuizKana[], words: KanaWord[], random = Math.random): (TypeStep | ChoiceStep | BuildStep)[] {
  const newest = wordsWith(recent, reached, words, 6, random).slice(0, TEST_WORDS / 2);
  const taken = new Set(newest.map((w) => w.reading));
  const older = wordsWith(reached, reached, words, 6, random).filter((w) => !taken.has(w.reading));
  const picked = shuffle([...newest, ...older.slice(0, TEST_WORDS - newest.length)], random);
  const known = readable(reached);
  const meanings = older.length >= 3 ? older : words;
  return picked.map((word, i) => {
    if (i % 3 === 0) return readWordStep(word);
    if (i % 3 === 1) return meaningStep({ ...word, itemId: "", text: word.reading }, meanings, random);
    return buildStep(word, known, random);
  });
}
