// Teach Tama: Tama writes a letter, a word or a kanji, sometimes wrongly, and the learner marks it.
import { kanaPaths, type Point } from "@/lib/strokes";
import { pathLength } from "@/lib/strokes/geometry";
import { referenceStrokes } from "@/lib/strokes/judge";
import { shuffle } from "./steps";

export type Slip = "order" | "direction";
export type Mark = "right" | Slip;

/** One written character. Kanji bring their own KanjiVG paths; kana are looked up. */
export interface Glyph {
  character: string;
  /** Said when the learner is asked to write it: romaji, or a kanji's meaning. */
  name: string;
  strokes?: string[];
}

export interface Subject {
  kind: "letter" | "word" | "kanji";
  /** What Tama says it wrote. */
  said: string;
  /** As written, for the list at the end. */
  text: string;
  glyphs: Glyph[];
}

export interface Attempt extends Subject {
  mark: Mark;
  /** The character the slip is in. 0 when there is none. */
  at: number;
  /** The strokes of that character in the order Tama writes them, each an index into its paths. */
  order: number[];
  /** The stroke of that character Tama draws from the wrong end, if any. */
  backwards: number | null;
}

export const ROUND = 6;
/** Longer words would make squares too small to read on a phone. */
export const LONGEST_WORD = 3;
/** More strokes than this and the numbers sit on top of each other. */
export const MOST_STROKES = 12;
/** A shorter stroke is too small to see which way it was drawn. */
const SEEN_BACKWARDS = 20;

export const pathsOf = ({ character, strokes }: Glyph): string[] => strokes ?? kanaPaths[character] ?? [];
const linesOf = (glyph: Glyph) => referenceStrokes(glyph.character, pathsOf(glyph));

/** Strokes that can go wrong. The small marks of が and ぱ are too alike to tell apart on screen. */
function body(glyph: Glyph): number {
  const parts = glyph.strokes ? "" : glyph.character.normalize("NFD");
  const marks = parts.includes("\u3099") ? 2 : parts.includes("\u309A") ? 1 : 0;
  return pathsOf(glyph).length - marks;
}

const longStrokes = (glyph: Glyph) =>
  linesOf(glyph).slice(0, body(glyph)).flatMap((stroke, i) => (pathLength(stroke) >= SEEN_BACKWARDS ? [i] : []));

const canSlip: Record<Slip, (glyph: Glyph) => boolean> = {
  order: (glyph) => body(glyph) > 1,
  direction: (glyph) => longStrokes(glyph).length > 0,
};

const pickOne = <T,>(list: T[], random: () => number): T => list[Math.floor(random() * list.length)];

function attempt(subject: Subject, wanted: Mark, random: () => number): Attempt {
  const able = (slip: Slip) => subject.glyphs.flatMap((glyph, i) => (canSlip[slip](glyph) ? [i] : []));
  const other: Slip = wanted === "order" ? "direction" : "order";
  const mark = wanted === "right" || able(wanted).length > 0 ? wanted : able(other).length > 0 ? other : "right";
  const at = mark === "right" ? 0 : pickOne(able(mark), random);
  const order = pathsOf(subject.glyphs[at]).map((_, i) => i);
  let backwards: number | null = null;
  if (mark === "order") {
    const first = Math.floor(random() * (body(subject.glyphs[at]) - 1));
    [order[first], order[first + 1]] = [order[first + 1], order[first]];
  }
  if (mark === "direction") backwards = pickOne(longStrokes(subject.glyphs[at]), random);
  return { ...subject, mark, at, order, backwards };
}

/**
 * One round: letters, kanji and words in turn as far as the learner has them,
 * and as many right as wrong order as wrong direction, where those allow it.
 */
export function attempts(subjects: Subject[], random = Math.random): Attempt[] {
  const piles = shuffle(["letter", "kanji", "word"] as const, random).map((kind) => shuffle(subjects.filter((s) => s.kind === kind), random));
  const chosen: Subject[] = [];
  for (let turn = 0; chosen.length < ROUND && piles.some((pile) => turn < pile.length); turn++) {
    for (const pile of piles) if (turn < pile.length && chosen.length < ROUND) chosen.push(pile[turn]);
  }
  const marks = shuffle<Mark>(chosen.map((_, i) => (["right", "order", "direction"] as const)[i % 3]), random);
  return shuffle(chosen.map((subject, i) => attempt(subject, marks[i], random)), random);
}

/** The strokes of one character as Tama writes them. */
export const writingOrder = (a: Attempt, glyph: number): number[] => (glyph === a.at ? a.order : pathsOf(a.glyphs[glyph]).map((_, i) => i));

export const turned = (a: Attempt, glyph: number, stroke: number): boolean => glyph === a.at && stroke === a.backwards;

/** Where the pen touches down for a stroke: at its far end when it is drawn backwards. */
export function startOf(glyph: Glyph, stroke: number, backwards = false): Point {
  const line = linesOf(glyph)[stroke];
  return line[backwards ? line.length - 1 : 0];
}

/** Seconds each stroke takes to write, longer ones taking longer. */
export const strokeSeconds = (glyph: Glyph, stroke: number) => Math.min(1.1, 0.35 + pathLength(linesOf(glyph)[stroke]) / 160);

/** What happened, said by Tama after the learner has marked it. */
export function explain({ mark, at, order, backwards, glyphs }: Attempt): string {
  if (mark === "right") return "I wrote it the right way.";
  const where = glyphs.length > 1 ? `In ${glyphs[at].character}, ` : "";
  if (mark === "direction") return `${where}I drew stroke ${backwards! + 1} from the wrong end.`;
  const first = order.findIndex((stroke, i) => stroke !== i);
  return `${where}I swapped stroke ${first + 1} and stroke ${first + 2}.`;
}
