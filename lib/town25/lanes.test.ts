import { describe, expect, it } from "vitest";
import { keepClear, wander, type Rect } from "./lanes";

describe("a way", () => {
  const street: Rect = [0, 500, 800, 36];

  it("steps aside for what is built beside it, also when that comes after it was first drawn", () => {
    const before = wander(street, 400);
    keepClear([360, 2000, 80, 80]);
    expect(wander(street, 400)).toEqual(before);
    // A house over the top half of the street.
    keepClear([360, 440, 80, 75]);
    const { off, near } = wander(street, 400);
    expect(street[1] + off - near).toBeGreaterThanOrEqual(518);
  });
});
