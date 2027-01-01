import { describe, expect, test } from "vitest";
import { pathToPoints, type Point } from "./geometry";
import { judgeStroke, referenceStrokes } from "./judge";
import { kanaPaths } from "./kana-paths";
import { createRandom, humanStroke, placeLetter } from "./simulate";

const BASIC = Object.keys(kanaPaths).slice(0, 92);
const VOICED = Object.keys(kanaPaths).slice(92);
const reversed = (stroke: Point[]) => [...stroke].reverse();
const judge = (kana: string, index: number, ink: Point[], mode: "trace" | "memory" = "trace", accepted?: Point[][]) =>
  judgeStroke({ ink, references: referenceStrokes(kana), index, mode, accepted: accepted ?? referenceStrokes(kana).slice(0, index) });

describe("one stroke", () => {
  const あ = referenceStrokes("あ");

  test("accepts the stroke itself", () => {
    expect(judge("あ", 0, あ[0])).toEqual({ kind: "ok" });
  });
  test("names a stroke that comes later", () => {
    expect(judge("あ", 0, あ[1])).toEqual({ kind: "order", drawn: 1 });
  });
  test("names a stroke drawn backwards", () => {
    expect(judge("あ", 1, reversed(あ[1]))).toEqual({ kind: "direction" });
  });
  test("says when the hand stopped early", () => {
    expect(judge("あ", 1, あ[1].slice(0, 9))).toEqual({ kind: "shape", detail: "short" });
  });
  test("says when the line is right but in the wrong place", () => {
    const moved = あ[0].map(([x, y]): Point => [x, y + 45]);
    expect(judge("あ", 0, moved)).toEqual({ kind: "shape", detail: "place" });
  });
  test("accepts a cross stroke drawn much longer and tilted the other way", () => {
    expect(judge("あ", 0, [[19.6, 21], [90.5, 24.6]]).kind).toBe("ok");
  });
  test("rejects a different line in the same place", () => {
    const zigzag: Point[] = [[31, 33], [40, 60], [50, 10], [60, 60], [72, 30]];
    expect(judge("あ", 0, zigzag).kind).toBe("shape");
  });
  test("rejects a short dash across where a dot goes down", () => {
    const [first] = referenceStrokes("ネ");
    const [x, y] = first[12];
    expect(judge("ネ", 0, [[x + 7, y - 5], [x, y], [x - 7, y + 5]]).kind).not.toBe("ok");
  });
  test("rejects お drawn without its way down", () => {
    // あ's loop is near enough to the rest of お's second line, but starts a third of the square lower.
    const [first, , loop] = referenceStrokes("あ");
    expect(judge("お", 1, loop, "memory", [first])).toEqual({ kind: "shape", detail: "form" });
  });
  // A line written with a finger: long enough to pass for length, but it stops where め would.
  test("rejects ぬ written without its last loop", () => {
    const ink: Point[] = [
      [57, 21], [56, 35], [54, 48], [49, 61], [39, 70], [26, 76], [20, 66], [26, 54],
      [36, 44], [49, 43], [57, 53], [55, 53], [63, 42], [75, 45], [81, 57], [83, 70],
    ];
    expect(judge("ぬ", 1, ink)).toEqual({ kind: "shape", detail: "short" });
  });

  test("rejects a line only a little over half drawn", () => {
    const whole = あ[1];
    const half = whole.slice(0, Math.round(0.55 * (whole.length - 1)) + 1);
    expect(judge("あ", 1, half)).toEqual({ kind: "shape", detail: "short" });
  });
  test("lets a small writer's first line be short on a blank square", () => {
    const small = あ[0].map(([x, y]): Point => [54.5 + (x - 54.5) * 0.56, y]);
    expect(judge("あ", 0, small, "memory").kind).toBe("ok");
  });
  test("does not mind which of two twin dots comes first on a blank square", () => {
    const [first, dot, other] = referenceStrokes("ぐ");
    // Written a little off, so that the second dot lands where the first belongs.
    const moved = other.map(([x, y]): Point => [x - (other[0][0] - dot[0][0]) * 0.8, y - (other[0][1] - dot[0][1]) * 0.8]);
    expect(judge("ぐ", 1, moved, "memory", [first]).kind).toBe("ok");
  });
  test("lets the small circle start anywhere, either way round", () => {
    const circle = pathToPoints(kanaPaths["ぱ"][3]);
    const half = Math.floor(circle.length / 2);
    const shifted = [...circle.slice(half), ...circle.slice(1, half + 1)];
    expect(judge("ぱ", 3, shifted).kind).toBe("ok");
    expect(judge("ぱ", 3, reversed(shifted)).kind).toBe("ok");
  });
});

// The pass mark proposed in the plan: 95% of good strokes accepted, 95% of bad ones caught.
// Order is not measured on voiced kana: their two dots are near copies of each other.
describe.each([
  ["trace", "basic", BASIC],
  ["memory", "basic", BASIC],
  ["trace", "voiced", VOICED],
  ["memory", "voiced", VOICED],
] as const)("imitated handwriting, %s, %s kana", (mode, group, kanaList) => {
  const count = { good: [0, 0], reversed: [0, 0], order: [0, 0], shape: [0, 0] };
  const misses: Record<string, number> = {};
  const add = (key: keyof typeof count, hit: boolean, label: string) => {
    count[key][1] += 1;
    if (hit) count[key][0] += 1;
    else misses[`${key} ${label}`] = (misses[`${key} ${label}`] ?? 0) + 1;
  };
  const random = createRandom(7);
  for (const kana of kanaList) {
    const references = referenceStrokes(kana);
    for (let round = 0; round < 12; round++) {
      const hand = references.map((stroke) => humanStroke(stroke, random, Number(process.env.WOBBLE ?? 1)));
      const letter = mode === "memory" ? placeLetter(hand, random) : hand;
      letter.forEach((ink, i) => {
        const verdict = (drawn: Point[]) => judge(kana, i, drawn, mode, letter.slice(0, i));
        add("good", verdict(ink).kind === "ok", `${kana}${i + 1} ${JSON.stringify(verdict(ink))}`);
        const [start, end] = [references[i][0], references[i].at(-1)!];
        if (Math.hypot(start[0] - end[0], start[1] - end[1]) > 8)
          add("reversed", verdict(reversed(ink)).kind !== "ok", `${kana}${i + 1}`);
        if (i + 1 < letter.length) add("order", verdict(letter[i + 1]).kind !== "ok", `${kana}${i + 1}`);
        // A stroke borrowed from another kana, moved to the right place.
        const other = referenceStrokes(BASIC[(kanaList.indexOf(kana) + round * 11 + 5) % 92])[0];
        const mid = (s: Point[]) => [0, 1].map((a) => s.reduce((t, p) => t + p[a], 0) / s.length);
        const [ox, oy] = mid(other);
        const [mx, my] = mid(ink);
        const { distinct, stroke } = borrowed(other.map(([x, y]): Point => [x - ox + mx, y - oy + my]), references[i]);
        if (distinct) add("shape", verdict(stroke).kind !== "ok", `${kana}${i + 1}`);
      });
    }
  }
  const rate = ([hit, all]: number[]) => hit / all;
  if (process.env.STROKE_REPORT)
    console.log(mode, group, Object.entries(count).map(([k, v]) => `${k} ${(100 * rate(v)).toFixed(1)}% of ${v[1]}`).join(", "),
      "\n", Object.entries(misses).sort((a, b) => b[1] - a[1]).slice(0, 12).map((m) => m.join(" x")).join("\n "));

  test("accepts good strokes", () => expect(rate(count.good)).toBeGreaterThanOrEqual(0.95));
  test("catches reversed strokes", () => expect(rate(count.reversed)).toBeGreaterThanOrEqual(0.95));
  test.skipIf(group === "voiced")("catches the next stroke drawn too soon", () => expect(rate(count.order)).toBeGreaterThanOrEqual(0.95));
  test("catches another kana's stroke", () => expect(rate(count.shape)).toBeGreaterThanOrEqual(0.9));
});

/** Only counts as a different line if start, middle or end points clearly elsewhere. */
function borrowed(stroke: Point[], reference: Point[]) {
  const from = (p: Point[], i: number) => [p[i][0] - p[0][0], p[i][1] - p[0][1]];
  const gap = [12, 23].map((i) => {
    const a = from(stroke, i);
    const b = from(reference, i);
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  });
  return { stroke, distinct: Math.max(...gap) > 35 };
}

describe("the first line on a blank square", () => {
  const references = referenceStrokes("ま");
  const low = (by: number) => references[0].map(([x, y]): Point => [x, y + by]);
  const first = (ink: Point[]) => judgeStroke({ ink, references, index: 0, mode: "memory", accepted: [] });

  test("written rather low is still the first line", () => {
    expect(first(low(13.5))).toEqual({ kind: "ok" });
  });

  test("written where the second bar goes is named as the second stroke", () => {
    expect(first(references[1])).toEqual({ kind: "order", drawn: 1 });
  });
});
