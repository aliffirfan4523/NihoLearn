import { expect, test } from "vitest";
import { helpLevel } from "./town25-learning";

test("the story holds back more as more has been passed", () => {
  expect(helpLevel("Complete Beginner", false)).toBe(0);
  expect(helpLevel("Some Hiragana", false)).toBe(0);
  expect(helpLevel("Complete Beginner", true)).toBe(1);
  expect(helpLevel("Passed kana", false)).toBe(1);
  expect(helpLevel("Passed N5", true)).toBe(2);
  expect(helpLevel("Passed N1", false)).toBe(2);
});
