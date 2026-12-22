import { describe, expect, it } from "vitest";
import { ago, dayPhrase, lessonTitle, missReason, restDay } from "./copy";
import type { LessonPlan, LessonItem } from "./lesson";

const kana = (n: number): LessonItem[] => Array.from({ length: n }, (_, i) => ({ kind: "kana", itemId: `k${i}`, character: "あ", script: "hiragana", romaji: "a", lastDay: null }));
const words = (n: number): LessonItem[] => Array.from({ length: n }, (_, i) => ({ kind: "word", itemId: `w${i}`, text: "雨", reading: "あめ", meaning: "rain", lastDay: null }));
const plan = (reviews: LessonItem[], fresh: LessonItem[], check = false): LessonPlan => ({ reviews, fresh, check, waiting: 0 });

describe("the lesson title", () => {
  it.each([
    [plan(kana(12), kana(5)), "12 letters are due, then 5 new ones"],
    [plan(kana(1), kana(5)), "1 letter is due, then 5 new ones"],
    [plan(kana(2), kana(1)), "2 letters are due, then 1 new one"],
    [plan(kana(2), []), "2 letters are due"],
    [plan([...kana(3), ...words(2)], kana(5)), "3 letters and 2 words are due, then 5 new letters"],
    [plan(words(1), []), "1 word is due"],
    [plan([], kana(5)), "5 new letters today"],
    [plan([], words(5)), "5 new words today"],
    [plan([], kana(10), true), "10 letters to try from memory"],
    [plan(kana(2), kana(10), true), "2 letters are due, then 10 to try"],
    [plan([], []), "Nothing is due"],
  ])("%#: %s", (p, title) => expect(lessonTitle(p)).toBe(title));
});

it("says how long ago in plain words", () => {
  expect(ago("2026-12-22", "2026-12-22")).toBe("earlier today");
  expect(ago("2026-12-21", "2026-12-22")).toBe("yesterday");
  expect(ago("2026-12-20", "2026-12-22")).toBe("2 days ago");
});

it("names the next review day", () => {
  expect(dayPhrase("2026-12-23", "2026-12-22")).toBe("tomorrow");
  expect(dayPhrase("2026-12-25", "2026-12-22")).toBe("on Friday");
  expect(dayPhrase("2027-01-05", "2026-12-22")).toBe("on 5 January");
});

describe("a rest day", () => {
  const week = (marks: string) => [...marks].map((m, i) => ({ day: `2026-12-${16 + i}`, studied: m === "x" }));
  it("names a gap between two study days", () => expect(restDay(week("xx.xxx."))).toBe("Friday"));
  it("says nothing before the first day or about today", () => expect(restDay(week("...xxx."))).toBeNull());
  it("says nothing about a longer break", () => expect(restDay(week("x...xx."))).toBeNull());
});

it("explains a miss in one sentence, and admits when it cannot", () => {
  expect(missReason("direction")).toMatch(/direction/);
  expect(missReason(null)).toBe("");
});
