// The missing stroke game, without the drawing.
import { kanaPaths, type Point, type Strictness } from "@/lib/strokes";
import { pathLength } from "@/lib/strokes/geometry";
import { judgeStroke, referenceStrokes } from "@/lib/strokes/judge";
import { directionHint, type Message } from "@/lib/strokes/messages";
import { shuffle } from "./steps";

export interface Puzzle {
  character: string;
  romaji: string;
  /** Which stroke is gone, from 0. */
  gone: number;
}

const SHORTEST_STROKE = 4;

/** Letters with at least two strokes, so something is left to look at. */
export const canLoseStroke = (character: string) => (kanaPaths[character]?.length ?? 0) > 1;

export function puzzles(letters: { character: string; romaji: string }[], random = Math.random): Puzzle[] {
  return shuffle(letters.filter((l) => canLoseStroke(l.character)), random).map(({ character, romaji }) => ({
    character, romaji, gone: Math.floor(random() * kanaPaths[character].length),
  }));
}

/** Null when the stroke is right, "slip" when the pen only touched the paper, or what went wrong. */
export function checkStroke({ character, gone }: Puzzle, ink: Point[], strictness?: Strictness, anyOrder = false): Message | "slip" | null {
  if (ink.length < 2 || pathLength(ink) < SHORTEST_STROKE) return "slip";
  const references = referenceStrokes(character);
  // The missing stroke goes last, so that every other one counts as already there.
  const order = [...references.filter((_, i) => i !== gone), references[gone]];
  const judge = (line: Point[]) => judgeStroke({ ink: line, references: order, index: order.length - 1, mode: "trace", accepted: [], strictness });
  let verdict = judge(ink);
  if (anyOrder && verdict.kind === "direction") verdict = judge([...ink].reverse());
  if (verdict.kind === "ok") return null;
  if (verdict.kind === "direction") return { title: "Right line, wrong way", text: directionHint(references[gone]) };
  const detail = verdict.kind === "shape" ? verdict.detail : "form";
  return {
    short: { title: "Too short", text: "It carries on further than that." },
    long: { title: "Too long", text: "It ends sooner than that." },
    place: { title: "Right shape, wrong place", text: "It belongs somewhere else in the letter." },
    form: { title: "Not that stroke", text: "Look at what is left, and try once more." },
  }[detail];
}
