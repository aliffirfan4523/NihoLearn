import { pickOptions, shuffle, type ChoiceStep, type RecallStep } from "@/lib/practice/steps";
import { alsoRight, meanTheSame } from "@/lib/practice/meaning";
import { matchesSentence } from "@/lib/practice/typing";

export { meanTheSame };

export interface QuizWord {
  id: string;
  word: string;
  reading: string;
  meaning: string;
}

const firstOf = (list: string) => list.split(/;\s*/)[0];
const face = (w: QuizWord) => ({ text: firstOf(w.word), reading: firstOf(w.reading) });

export function wordReveal(w: QuizWord): string {
  const { text, reading } = face(w);
  return `${text}${reading === text ? "" : ` (${reading})`} means ${w.meaning.replace(/;\s*/g, ", ")}.`;
}

export const WORD_WAYS: { value: WordWay; label: string }[] = [
  { value: "meaning", label: "To English" },
  { value: "japanese", label: "To Japanese" },
  { value: "type", label: "Type it" },
];

export type WordWay = "meaning" | "japanese" | "type";

export function wordStep(w: QuizWord, others: QuizWord[], way: Exclude<WordWay, "type">, random = Math.random): ChoiceStep {
  const { text, reading } = face(w);
  const usable = others.filter((o) => o.id !== w.id && !meanTheSame(o.meaning, w.meaning) && face(o).text !== text);
  const reveal = wordReveal(w);
  if (way === "meaning") {
    const answer = w.meaning.replace(/;\s*/g, ", ");
    return {
      type: "choice",
      question: "What does it mean?",
      text,
      clue: reading === text ? undefined : reading,
      options: pickOptions(answer, usable.map((o) => o.meaning.replace(/;\s*/g, ", ")), random),
      answer,
      reveal,
    };
  }
  const show = (o: QuizWord) => (face(o).reading === face(o).text ? face(o).text : `${face(o).text}（${face(o).reading}）`);
  return {
    type: "choice",
    question: "How do you say it in Japanese?",
    clue: w.meaning.replace(/;\s*/g, ", "),
    options: pickOptions(show(w), usable.map(show), random),
    optionsAreJapanese: true,
    answer: show(w),
    reveal,
  };
}

/** A pattern word such as ～円 cannot be typed as it stands. */
export const canType = (w: QuizWord) => !/[～〜（）()…]/.test(w.word + w.reading);

const split = (list: string) => list.split(/;\s*/).filter(Boolean);

/** Asks for the word behind an English meaning. Another word of the level meaning the same is right too. */
export function recallStep(w: QuizWord, others: QuizWord[]): RecallStep {
  const same = others.filter((o) => o.id !== w.id && canType(o) && alsoRight(w.meaning, o.meaning));
  return {
    type: "recall",
    question: "Type it in Japanese",
    clue: w.meaning.replace(/;\s*/g, ", "),
    accept: [w, ...same].flatMap((o) => split(o.word).flatMap((japanese) => split(o.reading).map((reading) => ({ japanese, reading })))),
    reveal: wordReveal(w),
  };
}

export const matchesWord = (typed: string, step: Pick<RecallStep, "accept">) => step.accept.some((answer) => matchesSentence(typed, answer));

/** How alike two readings are, so the wrong answers are worth thinking about. */
function likeness(a: string, b: string): number {
  const shared = [...new Set(a)].filter((c) => b.includes(c)).length;
  return shared * 2 - Math.abs(a.length - b.length);
}

/** A list reading such as "けっこん (する)" or "しんぱいする" for 心配, cut down to the word on screen. */
function readingOf(word: string, reading: string): string {
  const bare = reading.replace(/[(（].*?[)）]|[～〜]/g, "").trim();
  return word.endsWith("する") ? bare : bare.replace(/(?<=..)する$/, "");
}

/**
 * Asks how a word written in kanji is read. `known` lists the dictionary's readings of words that have
 * several (一日 is いちにち and ついたち), so none of them is offered as a wrong one.
 */
export function readingStep(w: QuizWord, others: QuizWord[], random = Math.random, known: Record<string, string[]> = {}): ChoiceStep {
  const shown = (o: QuizWord) => readingOf(face(o).text, face(o).reading);
  const { text } = face(w);
  const reading = shown(w);
  const right = new Set([reading, ...w.reading.split(/;\s*/), ...(known[text] ?? []), ...others.filter((o) => face(o).text === text).map(shown)]);
  const alike = [...new Set(shuffle(others, random).map(shown))]
    .filter((other) => !right.has(other))
    .sort((a, b) => likeness(reading, b) - likeness(reading, a))
    .slice(0, 3);
  return {
    type: "choice",
    question: "How do you read it?",
    text,
    options: pickOptions(reading, alike, random),
    optionsAreJapanese: true,
    answer: reading,
    reveal: wordReveal(w),
  };
}

export function kanjiMeaningStep(k: { character: string; meaning: string }, others: { character: string; meaning: string }[], random = Math.random): ChoiceStep {
  const answer = k.meaning.replace(/;\s*/g, ", ");
  const usable = others.filter((o) => o.character !== k.character && !meanTheSame(o.meaning, k.meaning));
  return {
    type: "choice",
    question: "What does this kanji mean?",
    text: k.character,
    options: pickOptions(answer, usable.map((o) => o.meaning.replace(/;\s*/g, ", ")), random),
    answer,
    reveal: `${k.character} means ${answer}.`,
  };
}

type Sign = { character: string; meaning: string };

const sense = (k: Sign) => k.meaning.replace(/;\s*/g, ", ");

/** Picks the kanji for a meaning from among those that look like it. `others` fill up a short group. */
export function lookAlikeStep(k: Sign, alike: Sign[], others: Sign[], random = Math.random): ChoiceStep {
  const near = shuffle(alike.filter((o) => !meanTheSame(o.meaning, k.meaning)), random).slice(0, 3);
  const fill = shuffle(others.filter((o) => o.character !== k.character && !near.some((n) => n.character === o.character) && !meanTheSame(o.meaning, k.meaning)), random);
  const wrong = [...near, ...fill.slice(0, 3 - near.length)];
  return {
    type: "choice",
    question: "Look closely. Which kanji means this?",
    clue: sense(k),
    options: pickOptions(k.character, wrong.map((o) => o.character), random),
    optionsAreJapanese: true,
    answer: k.character,
    reveal: [k, ...near].map((o) => `${o.character} means ${sense(o)}.`).join(" "),
  };
}
