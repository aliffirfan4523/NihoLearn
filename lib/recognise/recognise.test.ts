import { expect, test } from "vitest";
import type { Point } from "@/lib/strokes/geometry";
import { rank } from "./kana";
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
  expect(rank([1, 3, 0], labels)[0].kana).toBe("ヘ");
  const hiragana = rank([1, 3, 0], labels, "hiragana");
  expect(hiragana.map(({ kana }) => kana)).toEqual(["へ", "く"]);
  expect(hiragana.reduce((sum, { chance }) => sum + chance, 0)).toBeCloseTo(1);
});
