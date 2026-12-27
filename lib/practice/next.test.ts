import { expect, test } from "vitest";
import { nextPractice } from "./next";

const today = "2026-12-27";

test("nothing is offered before anything has been written", () => {
  expect(nextPractice({ mistakes: 0, written: 0, today })).toBeNull();
});

test("mistakes come first", () => {
  expect(nextPractice({ mistakes: 1, written: 46, today })).toMatchObject({ href: "/practice/mistakes", text: "1 thing to try again." });
});

test("a beginner mixes what they know, and with all the hiragana a different drill comes each day", () => {
  expect(nextPractice({ mistakes: 0, written: 10, today })?.href).toBe("/practice/mixed");
  const week = ["2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30"].map((day) => nextPractice({ mistakes: 0, written: 46, today: day })!.href);
  expect(new Set(week).size).toBe(4);
});

test("past N5 the drills are at the learner's level, without the N5 grammar quiz", () => {
  const week = ["2026-12-27", "2026-12-28", "2026-12-29"].map((day) => nextPractice({ mistakes: 0, written: 92, today: day, level: "N3" })!.href);
  expect(week).toContain("/practice/listening?hear=N3");
  expect(week).not.toContain("/practice/grammar");
});
