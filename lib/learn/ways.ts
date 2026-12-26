// The six ways to learn a letter. Writing is one; the other five are built here. Pure functions.
import { kanaRound, type QuizKana } from "@/lib/practice/kana";
import { pickOptions, shuffle, type BuildStep, type ChoiceStep, type SayStep, type TypeStep } from "@/lib/practice/steps";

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

/**
 * Words that use one of the letters and nothing the learner has not reached.
 * `reached` is every letter up to and including these.
 */
export function buildSteps(letters: QuizKana[], reached: QuizKana[], words: KanaWord[], count: number, random = Math.random): BuildStep[] {
  const known = new Set(reached.map((k) => k.character));
  const wanted = new Set(letters.map((k) => k.character));
  const fits = words.filter((w) => {
    const parts = [...w.reading];
    return parts.length >= 2 && parts.length <= 4 && parts.every((c) => known.has(c)) && parts.some((c) => wanted.has(c));
  });
  return shuffle(fits, random).slice(0, count).map((word) => {
    const parts = [...word.reading];
    const heard = new Set(parts.map(soundOf));
    const spare = shuffle([...known].filter((c) => !heard.has(soundOf(c))), random).slice(0, Math.max(1, WORD_TILES - parts.length));
    return { type: "build", answer: word.reading, meaning: word.meaning, tiles: shuffle([...parts, ...spare], random), reveal: `${word.reading}: ${word.meaning}.` };
  });
}

export interface Drill {
  /** The letter the lesson counts this question under. */
  itemId: string;
  step: TypeStep | SayStep | BuildStep | ChoiceStep;
}

/**
 * The mixed practice between tracing new letters and writing them from memory: every letter is read,
 * then heard or said in turn, then one look-alike question and one word.
 */
export function lessonDrills(
  letters: (QuizKana & { itemId: string })[],
  all: QuizKana[],
  reached: QuizKana[],
  words: KanaWord[],
  random = Math.random,
): Drill[] {
  if (!letters.length) return [];
  const idOf = (character: string) => (letters.find((l) => l.character === character) ?? letters[0]).itemId;
  const order = shuffle(letters, random);
  const heardOrSaid = order.map((k, i): Drill => ({
    itemId: k.itemId,
    step: i % 2 === 0 ? listenSteps([k], letters.length >= 4 ? letters : all.filter((o) => o.type === k.type), random)[0] : saySteps([k], random)[0],
  }));
  // Only letters already met are set against each other.
  const apart = apartSteps(letters, reached, random).find((s) => letters.some((l) => l.character === s.answer));
  const [word] = buildSteps(letters, reached, words, 1, random);
  return [
    ...readSteps(letters, random).map((step) => ({ itemId: idOf(step.character), step })),
    ...heardOrSaid,
    ...(apart ? [{ itemId: idOf(apart.answer as string), step: apart }] : []),
    ...(word ? [{ itemId: idOf([...word.answer].find((c) => letters.some((l) => l.character === c)) ?? ""), step: word }] : []),
  ];
}
