import type { EverydayPoint } from "@/lib/everyday/points";
import type { OrderSentence } from "@/lib/everyday/sentences";
import { shuffle, type ChoiceStep, type OrderStep } from "@/lib/practice/steps";

/** A sentence with one ＿ in it. */
export interface GapQuestion {
  text: string;
  reading?: string;
  clue: string;
  answer: string;
  wrong: string[];
  why: string;
}

const GAP = "＿";
/** Word joiners keep the blank on one line. */
const WIDE_GAP = "＿\u2060＿\u2060＿";

export function gapStep(question: GapQuestion, random = Math.random): ChoiceStep {
  const fill = (text: string) => text.replace(GAP, question.answer);
  const reading = question.reading ? ` (${fill(question.reading)})` : "";
  return {
    type: "choice",
    question: "What goes in the gap?",
    text: question.text.replace(GAP, WIDE_GAP),
    clue: question.clue,
    options: shuffle([question.answer, ...question.wrong], random),
    optionsAreJapanese: true,
    answer: question.answer,
    reveal: `${fill(question.text)}${reading} ${question.why}`,
  };
}

/** One question for each point, in a random order, until there are enough. */
export function everydayRound(points: EverydayPoint[], count: number, random = Math.random): ChoiceStep[] {
  const mixed = shuffle(points, random).map((point) => ({ point, questions: shuffle(point.questions, random) }));
  const longest = Math.max(0, ...mixed.map(({ questions }) => questions.length));
  return Array.from({ length: longest }, (_, turn) => turn)
    .flatMap((turn) => mixed.flatMap(({ point, questions }) => (questions[turn] ? [{ point, question: questions[turn] }] : [])))
    .slice(0, count)
    .map(({ point, question }) => gapStep({ ...question, why: `${point.title}: ${point.meaning}.` }, random));
}

/** Turns a row of the ParticleExercise table into a gap question. */
export function particleQuestion(row: { japanese: string; reading: string; translation: string; correctParticle: string; options: string; explanation: string }): GapQuestion {
  const tidy = (text: string) => text.replace(/\s*\[blank\]\s*/, GAP);
  return {
    text: tidy(row.japanese),
    reading: tidy(row.reading),
    clue: row.translation,
    answer: row.correctParticle,
    wrong: (JSON.parse(row.options) as string[]).filter((option) => option !== row.correctParticle),
    why: row.explanation,
  };
}

export function orderStep(sentence: OrderSentence, random = Math.random): OrderStep {
  const tiles = sentence.groups.flat();
  let mixed = shuffle(tiles, random);
  // Never hand over the answer already in order.
  while (isRightOrder(mixed, sentence.groups)) mixed = shuffle(tiles, random);
  return { type: "order", groups: sentence.groups, tiles: mixed, clue: sentence.english, reading: sentence.reading, reveal: `${tiles.join("")} ${sentence.english}` };
}

/** Groups may trade places, apart from the last one. Inside a group the order is fixed. */
export function isRightOrder(tiles: string[], groups: string[][]): boolean {
  if (tiles.length !== groups.flat().length) return false;
  const left = groups.slice(0, -1);
  let at = 0;
  const startsHere = (group: string[]) => group.every((tile, i) => tiles[at + i] === tile);
  while (left.length > 0) {
    const next = left.findIndex(startsHere);
    if (next < 0) return false;
    at += left[next].length;
    left.splice(next, 1);
  }
  return startsHere(groups[groups.length - 1]);
}
