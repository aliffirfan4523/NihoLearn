// Teach Tama: Tama writes a letter, sometimes wrongly, and the learner marks it.
import { kanaPaths, type Point } from "@/lib/strokes";
import { pathLength } from "@/lib/strokes/geometry";
import { referenceStrokes } from "@/lib/strokes/judge";
import { shuffle } from "./steps";

export type Slip = "order" | "direction";
export type Mark = "right" | Slip;

export interface Attempt {
  character: string;
  romaji: string;
  mark: Mark;
  /** The strokes in the order Tama writes them, each an index into the letter's paths. */
  order: number[];
  /** The stroke Tama draws from the wrong end, if any. */
  backwards: number | null;
}

export const ROUND = 6;
/** A shorter stroke is too small to see which way it was drawn. */
const SEEN_BACKWARDS = 20;

/** Strokes that can go wrong. The small marks of が and ぱ are too alike to tell apart on screen. */
function body(character: string): number {
  const parts = character.normalize("NFD");
  const marks = parts.includes("\u3099") ? 2 : parts.includes("\u309A") ? 1 : 0;
  return (kanaPaths[character]?.length ?? 0) - marks;
}

const longStrokes = (character: string) =>
  referenceStrokes(character).slice(0, body(character)).flatMap((stroke, i) => (pathLength(stroke) >= SEEN_BACKWARDS ? [i] : []));

const canSlip: Record<Slip, (character: string) => boolean> = {
  order: (character) => body(character) > 1,
  direction: (character) => longStrokes(character).length > 0,
};

function attempt(character: string, romaji: string, wanted: Mark, random: () => number): Attempt {
  const other: Slip = wanted === "order" ? "direction" : "order";
  const mark = wanted === "right" || canSlip[wanted](character) ? wanted : canSlip[other](character) ? other : "right";
  const order = kanaPaths[character].map((_, i) => i);
  let backwards: number | null = null;
  if (mark === "order") {
    const first = Math.floor(random() * (body(character) - 1));
    [order[first], order[first + 1]] = [order[first + 1], order[first]];
  }
  if (mark === "direction") {
    const long = longStrokes(character);
    backwards = long[Math.floor(random() * long.length)];
  }
  return { character, romaji, mark, order, backwards };
}

/** One round: as many right as wrong order as wrong direction, where the letters allow it. */
export function attempts(letters: { character: string; romaji: string }[], random = Math.random): Attempt[] {
  const chosen = shuffle(letters.filter((l) => kanaPaths[l.character]), random).slice(0, ROUND);
  const marks = shuffle<Mark>(chosen.map((_, i) => (["right", "order", "direction"] as const)[i % 3]), random);
  return chosen.map(({ character, romaji }, i) => attempt(character, romaji, marks[i], random));
}

/** Where Tama's pen touched down for a stroke. */
export function startOf({ character, backwards }: Attempt, stroke: number): Point {
  const line = referenceStrokes(character)[stroke];
  return line[stroke === backwards ? line.length - 1 : 0];
}

/** Seconds each stroke takes to write, longer ones taking longer. */
export const strokeSeconds = (character: string, stroke: number) =>
  Math.min(1.1, 0.35 + pathLength(referenceStrokes(character)[stroke]) / 160);

/** What happened, said to the learner after they have marked it. */
export function explain({ mark, order, backwards }: Attempt): string {
  if (mark === "right") return "I wrote it the right way.";
  if (mark === "direction") return `I drew stroke ${backwards! + 1} from the wrong end.`;
  const first = order.findIndex((stroke, i) => stroke !== i);
  return `I swapped stroke ${first + 1} and stroke ${first + 2}.`;
}
