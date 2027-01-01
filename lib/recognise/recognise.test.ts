import { expect, test } from "vitest";
import type { Point } from "@/lib/strokes/geometry";
import { merge, rank } from "./reader";
import cases from "./render.fixture.json";
import { renderStrokes, SIZE } from "./render";

test.each(cases)("draws $kana the way the model was trained", ({ strokes, picture }) => {
  const drawn = renderStrokes(strokes as Point[][]);
  const worst = Math.max(...picture.map((ink, i) => Math.abs(ink - drawn[i])));
  expect(worst).toBeLessThan(0.005);
});

test("does not mind where or how big the letter was drawn", () => {
  const strokes: Point[][] = [[[0, 0], [10, 20]], [[20, 0], [20, 20]]];
  const elsewhere = strokes.map((stroke) => stroke.map(([x, y]): Point => [x * 8 + 100, y * 8 + 40]));
  const [a, b] = [renderStrokes(strokes), renderStrokes(elsewhere)];
  expect(Math.max(...a.map((ink, i) => Math.abs(ink - b[i])))).toBeLessThan(1e-4);
});

test("a lone dot and an empty square do not break it", () => {
  expect(renderStrokes([[[5, 5]]]).some((ink) => ink > 0)).toBe(true);
  expect(renderStrokes([])).toEqual(new Float32Array(SIZE * SIZE));
});

test("ranks guesses, and keeps to one script when asked", () => {
  const labels = ["へ", "ヘ", "く"];
  expect(rank([1, 3, 0], labels)[0].character).toBe("ヘ");
  const hiragana = rank([1, 3, 0], labels, "hiragana");
  expect(hiragana.map(({ character }) => character)).toEqual(["へ", "く"]);
  expect(hiragana.reduce((sum, { chance }) => sum + chance, 0)).toBeCloseTo(1);
});

test("a larger picture holds the same drawing", () => {
  const strokes: Point[][] = [[[0, 0], [10, 20]], [[20, 0], [20, 20]]];
  const picture = renderStrokes(strokes, 64);
  expect(picture).toHaveLength(64 * 64);
  // The line on the right ends 5 pixels from the edge.
  expect(picture[32 * 64 + 58]).toBe(1);
  expect(picture[32 * 64 + 63]).toBe(0);
});

test("mixes the two models' guesses", () => {
  const names = (...lists: [string, number][][]) => {
    const [a, b] = lists.map((list) => list.map(([character, chance]) => ({ character, chance })));
    return merge(a, b, 4).map(({ character }) => character).join("");
  };
  // Twins come first, in order of chance.
  expect(names([["ロ", 0.6], ["コ", 0.05], ["ワ", 0.01]], [["口", 0.9], ["回", 0.02]])).toBe("口ロコワ");
  // A sure kanji is followed by kanji like it, with two places for kana.
  expect(names([["ほ", 0.05], ["き", 0.04], ["ジ", 0.03]], [["話", 0.9], ["詰", 0.01], ["語", 0.005]])).toBe("話詰ほき");
  expect(names([], [["話", 0.9]])).toBe("話");
});
