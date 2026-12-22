import { expect, test } from "vitest";
import { pathToPoints, pathLength, resample } from "./geometry";

test("follows relative and absolute curves, with repeated segments", () => {
  const points = pathToPoints("M10,20c0,10,0,20,0,30c10,0,20,0,30,0C40,40,40,30,40,20");
  expect(points[0]).toEqual([10, 20]);
  expect(points.at(-1)).toEqual([40, 20]);
  expect(pathLength(points)).toBeCloseTo(90, 0);
});

test("reads numbers written without separators", () => {
  expect(pathToPoints("M1.5,2c.5-.5,1-1,1.5-1.5").at(-1)).toEqual([3, 0.5]);
});

test("refuses path commands it cannot follow", () => {
  expect(() => pathToPoints("M0,0A5,5,0,0,1,10,10")).toThrow(/A/);
});

test("spreads points evenly however fast the hand moved", () => {
  expect(resample([[0, 0], [1, 0], [2, 0], [30, 0]], 4)).toEqual([[0, 0], [10, 0], [20, 0], [30, 0]]);
});
