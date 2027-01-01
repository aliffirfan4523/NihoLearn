import { centroid, distance, pathLength, pathToPoints, resample, SAMPLES, type Point } from "./geometry";
import { kanaPaths } from "./kana-paths";

/** "trace" follows a pale guide; "memory" is a blank square. */
export type TraceMode = "trace" | "memory";

/** How close the shape and place must be. Order and direction always count. */
export type Strictness = "relaxed" | "standard" | "strict";

export type Verdict =
  | { kind: "ok" }
  | { kind: "order"; drawn: number }
  | { kind: "direction" }
  | { kind: "shape"; detail: "short" | "long" | "place" | "form" };

// Limits in units of the 109-wide box, set by the measurements in judge.test.ts.
const MAX_FORM_GAP = 6;
const FORM_GAP_PER_LENGTH = 0.09;
const MAX_PLACE_GAP = 20;
/** A line starting further off than this has lost a part of itself, however well the rest matches. */
const MAX_START_GAP = 30;
/** Two strokes of one letter this alike in shape and this close, such as the two dots of ぐ. */
const TWIN_FORM_GAP = 3;
const TWIN_PLACE_GAP = 12;
/** A line much shorter than this is unfinished. */
const MIN_LENGTH_RATIO = 0.6;
/** On a blank square the first line also shows how big the writer writes, so it may be smaller. */
const MIN_FIRST_LENGTH_RATIO = 0.5;
const MAX_LENGTH_RATIO = 1.9;
/** Every part of a stroke's ending needs ink this near, or it was left off: ぬ without its last loop. */
const MAX_END_GAP = 18;
/** Looser on a blank square, where the ink is first fitted to the letter and lands less exactly. */
const MAX_END_GAP_MEMORY = 26;
/** How much of a stroke, from where it finishes, counts as its ending. */
const END_SHARE = 0.25;
/** Shrinks the shape and place limits. "relaxed" is the level the handwriting test measures. */
const TOLERANCE: Record<Strictness, number> = { relaxed: 1, standard: 0.8, strict: 0.6 };
/** Another reading of the stroke must fit this much better before we name it. */
const CLEARLY_BETTER = 0.72;
/**
 * The first line on a blank square can sit a little anywhere, so a later stroke of the same shape must
 * fit better still: ま's first bar, written low, is not its second bar.
 */
const CLEARLY_BETTER_FIRST = 0.55;

const cache = new Map<string, Point[]>();

/** The strokes to compare with. Kana are built in; other characters bring KanjiVG paths. */
export function referenceStrokes(character: string, paths = kanaPaths[character] ?? []): Point[][] {
  return paths.map((d) => {
    const stroke = cache.get(d) ?? resample(pathToPoints(d));
    cache.set(d, stroke);
    return stroke;
  });
}

type Input = {
  ink: Point[];
  references: Point[][];
  /** Which stroke is expected, from 0. */
  index: number;
  mode: TraceMode;
  /** The learner's accepted strokes so far; shows where and how big they write. */
  accepted: Point[][];
  strictness?: Strictness;
};

const averageGap = (a: Point[], b: Point[]) => a.reduce((sum, point, i) => sum + distance(point, b[i]), 0) / a.length;

function centred(points: Point[]) {
  const [cx, cy] = centroid(points);
  return points.map(([x, y]): Point => [x - cx, y - cy]);
}

/** How far the worst-missed point of the stroke's ending is from anything drawn. */
function endGap(ink: Point[], reference: Point[]) {
  const line = resample(ink, 120);
  const ending = resample(reference, 100).slice(100 * (1 - END_SHARE));
  return Math.max(...ending.map((point) => Math.min(...line.map((drawn) => distance(point, drawn)))));
}

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Maps the learner's writing onto the reference letter: one size and one shift, no rotation. */
function letterFit(from: Point[], to: Point[]): (point: Point) => Point {
  const [fx, fy] = centroid(from);
  const [tx, ty] = centroid(to);
  const a = centred(from);
  const b = centred(to);
  // Pull towards actual size: one short stroke says little about the size of the letter.
  const steady = SAMPLES * 150;
  const dot = (p: Point[], q: Point[]) => p.reduce((sum, [x, y], i) => sum + x * q[i][0] + y * q[i][1], 0);
  const scale = clamp((dot(a, b) + steady) / (dot(a, a) + steady), 0.65, 1.7);
  return ([x, y]) => [tx + (x - fx) * scale, ty + (y - fy) * scale];
}

type Fit = { form: number; place: number; total: number };

function compare(ink: Point[], reference: Point[]): Fit {
  // Hands vary a lot in how long they make a line, so forgive about half of that.
  const stretch = Math.sqrt(clamp(pathLength(reference) / pathLength(ink), 0.5, 2));
  const form = averageGap(centred(ink).map(([x, y]): Point => [x * stretch, y * stretch]), centred(reference));
  const place = distance(centroid(ink), centroid(reference));
  return { form, place, total: form + 0.4 * place };
}

const isLoop = (points: Point[]) => distance(points[0], points[points.length - 1]) < 0.2 * pathLength(points);

/** A small circle may start anywhere and go either way round. */
function compareLoop(ink: Point[], reference: Point[]): Fit {
  const ways = [ink, [...ink].reverse()].flatMap((way) =>
    way.map((_, i) => compare([...way.slice(i), ...way.slice(0, i)], reference))
  );
  return ways.reduce((best, fit) => (fit.total < best.total ? fit : best));
}

/** The line as it is compared: on a blank square, moved and sized to fit what is written already. */
function placed({ ink, references, index, mode, accepted }: Input) {
  const drawn = resample(ink);
  if (mode !== "memory" || index === 0) return drawn;
  return drawn.map(letterFit(accepted.flatMap((s) => resample(s)), references.slice(0, index).flat()));
}

/** How far the line is from the stroke expected. Smaller is closer. */
export const strokeGap = (input: Input) => compare(placed(input), input.references[input.index]).total;

export function judgeStroke(input: Input): Verdict {
  const { references, index, mode, strictness = "relaxed" } = input;
  const reference = references[index];
  const drawn = placed(input);
  const backwards = [...drawn].reverse();
  // On a blank square the first stroke decides where the letter goes.
  const placeLimit = mode === "memory" && index === 0 ? MAX_PLACE_GAP * 1.5 : MAX_PLACE_GAP;

  const formLimit = (stroke: Point[]) => MAX_FORM_GAP * 0.5 + FORM_GAP_PER_LENGTH * pathLength(stroke);
  const fits = (fit: Fit, stroke: Point[]) => fit.form <= formLimit(stroke) && fit.place <= placeLimit;

  const loop = isLoop(reference);
  const forward = loop ? compareLoop(drawn, reference) : compare(drawn, reference);
  const reverse = loop ? forward : compare(backwards, reference);

  let other = { index, total: Math.min(forward.total, reverse.total) * (mode === "memory" && index === 0 ? CLEARLY_BETTER_FIRST : CLEARLY_BETTER) };
  references.forEach((stroke, i) => {
    if (i <= index) return;
    // Two marks that are copies of each other, side by side, cannot be told apart on a blank square.
    const twin = compare(stroke, reference);
    if (mode === "memory" && twin.form < TWIN_FORM_GAP && twin.place < TWIN_PLACE_GAP) return;
    for (const fit of [compare(drawn, stroke), compare(backwards, stroke)]) {
      if (fit.total < other.total && fits(fit, stroke)) other = { index: i, total: fit.total };
    }
  });
  if (other.index !== index) return { kind: "order", drawn: other.index };

  if (reverse.total < forward.total * CLEARLY_BETTER && fits(reverse, reference)) return { kind: "direction" };

  const lengthRatio = pathLength(drawn) / pathLength(reference);
  if (lengthRatio < (mode === "memory" && index === 0 ? MIN_FIRST_LENGTH_RATIO : MIN_LENGTH_RATIO)) return { kind: "shape", detail: "short" };
  if (lengthRatio > MAX_LENGTH_RATIO) return { kind: "shape", detail: "long" };
  const tolerance = TOLERANCE[strictness];
  if (forward.form > formLimit(reference) * tolerance) return { kind: "shape", detail: "form" };
  if (forward.place > placeLimit * tolerance) return { kind: "shape", detail: "place" };
  // A stroke missing its first part can still match in shape and middle: お without its way down.
  if (!loop && distance(drawn[0], reference[0]) > MAX_START_GAP) return { kind: "shape", detail: "form" };
  // And one missing its ending. The first line on a blank square may sit anywhere, so it cannot be told.
  if (!loop && !(mode === "memory" && index === 0) && endGap(drawn, reference) > (mode === "memory" ? 30 : MAX_END_GAP))
    return { kind: "shape", detail: lengthRatio < 0.85 ? "short" : "form" };
  return { kind: "ok" };
}
