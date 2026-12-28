import { describe, expect, it } from "vitest";
import { MAX_REVIEWS, NEW_LETTERS, CHECK_LETTERS, estimateMinutes, letterOrder, newPerDay, planLesson, reviewLimit, startSteps, afterStep, type Letter, type PlanInput, type WordCard } from "./lesson";

const letter = (i: number, extra: Partial<Letter> = {}): Letter => ({
  kind: "kana", itemId: `hira_${i}`, character: `c${i}`, script: "hiragana", romaji: `r${i}`, lastDay: null, ...extra,
});
const word = (i: number): WordCard => ({
  kind: "word", itemId: `w${i}`, text: `t${i}`, reading: `y${i}`, meaning: `m${i}`, lastDay: "2026-12-20",
});
const letters = (n: number, from = 0) => Array.from({ length: n }, (_, i) => letter(from + i));
const input = (over: Partial<PlanInput> = {}): PlanInput => ({
  due: [], next: letters(46), startedToday: 0, start: "nothing", ...over,
});

describe("planning a lesson", () => {
  it("gives a beginner five letters", () => {
    const plan = planLesson(input());
    expect(plan.reviews).toEqual([]);
    expect(plan.fresh.map((f) => f.itemId)).toEqual(letters(5).map((l) => l.itemId));
    expect(plan.check).toBe(false);
  });

  it("puts what is due before what is new", () => {
    const due = [letter(90), word(1)];
    const plan = planLesson(input({ due }));
    expect(plan.reviews).toEqual(due);
    expect(plan.fresh).toHaveLength(NEW_LETTERS);
  });

  it("caps a big backlog and adds nothing new on top of it", () => {
    const plan = planLesson(input({ due: letters(60, 100) }));
    expect(plan.reviews).toHaveLength(MAX_REVIEWS);
    expect(plan.waiting).toBe(60 - MAX_REVIEWS);
    expect(plan.fresh).toEqual([]);
  });

  it("gives a bigger daily goal a longer lesson, so a backlog holds new ones up less", () => {
    expect([5, 10, 15].map((perDay) => reviewLimit(perDay, false))).toEqual([20, 40, 60]);
    const plan = planLesson(input({ perDay: 15, due: letters(50, 100) }));
    expect(plan.reviews).toHaveLength(50);
    expect(plan.fresh.length).toBeGreaterThan(0);
  });

  it("stays short on the first day back after a break", () => {
    expect(planLesson(input({ perDay: 15, due: letters(80, 100), afterBreak: true })).reviews).toHaveLength(MAX_REVIEWS);
  });

  it("does not hand out a second set of new letters on the same day", () => {
    expect(planLesson(input({ startedToday: 5 })).fresh).toEqual([]);
    expect(planLesson(input({ startedToday: 2 })).fresh).toHaveLength(3);
  });

  it("fills the day with words once the stage's letters run out", () => {
    const plan = planLesson(input({ next: [letter(1), letter(2), word(1), word(2), word(3), word(4)] }));
    expect(plan.fresh.map((f) => f.kind)).toEqual(["kana", "kana", "word", "word", "word"]);
  });

  it("does not mix letters to try from memory with new words", () => {
    const plan = planLesson(input({ start: "some", next: [letter(1), word(1)] }));
    expect(plan.fresh).toHaveLength(1);
    expect(plan.check).toBe(true);
  });

  it("follows the learner's own number of new letters a day", () => {
    expect(planLesson(input({ perDay: 10 })).fresh).toHaveLength(10);
    expect(planLesson(input({ perDay: 10, startedToday: 5 })).fresh).toHaveLength(5);
    expect(planLesson(input({ perDay: 10, start: "some" })).fresh).toHaveLength(20);
  });

  it.each([[5, 5], [10, 10], [15, 15], [50, 15], [1, 5], [0, 5]])("turns a goal of %i into %i a day", (goal, perDay) => {
    expect(newPerDay(goal)).toBe(perDay);
  });

  it("gives another set when the learner asks for more", () => {
    expect(planLesson(input({ startedToday: 5, more: true })).fresh).toHaveLength(NEW_LETTERS);
  });

  it("checks more letters, without teaching first, for someone who knows some", () => {
    const plan = planLesson(input({ start: "some" }));
    expect(plan.check).toBe(true);
    expect(plan.fresh).toHaveLength(CHECK_LETTERS);
  });

  it("tries first only the letters an existing learner has practised before", () => {
    const old = letter(0, { tryFirst: true });
    const plan = planLesson(input({ next: [old, letter(1), letter(2)] }));
    expect(plan.check).toBe(false);
    expect(startSteps(plan).map((s) => [s.type, s.item.itemId])).toEqual([
      ["check", "hira_0"], ["meet", "hira_1"], ["trace", "hira_1"], ["meet", "hira_2"], ["trace", "hira_2"],
      ["write", "hira_1"], ["write", "hira_2"],
    ]);
  });

  it("moves to words when there are no letters left", () => {
    const plan = planLesson(input({ next: [word(1), word(2)] }));
    expect(plan.fresh.map((f) => f.kind)).toEqual(["word", "word"]);
  });

  it("goes straight to words for someone who knows all kana", () => {
    const plan = planLesson(input({ start: "all", next: [letter(1), word(1)] }));
    expect(plan.fresh.map((f) => f.itemId)).toEqual(["w1"]);
  });
});

describe("the order of a lesson", () => {
  it("shows a hint, then tracing, then writing from memory for every new letter", () => {
    const steps = startSteps(planLesson(input()));
    for (const l of letters(5)) {
      expect(steps.filter((s) => s.item.itemId === l.itemId).map((s) => s.type)).toEqual(["meet", "trace", "write"]);
    }
  });

  it("leaves other letters between tracing one and writing it from memory", () => {
    const steps = startSteps(planLesson(input()));
    for (const l of letters(5)) {
      const at = (type: string) => steps.findIndex((s) => s.type === type && s.item.itemId === l.itemId);
      expect(at("write") - at("trace")).toBeGreaterThan(1);
    }
  });

  it("still separates the two when only one new letter is left", () => {
    const steps = startSteps(planLesson(input({ next: letters(1) })));
    expect(steps.map((s) => s.type)).toEqual(["meet", "trace", "write"]);
  });

  it("asks for due letters from memory and due words on cards", () => {
    const steps = startSteps(planLesson(input({ due: [letter(90), word(1)], next: [] })));
    expect(steps.map((s) => s.type)).toEqual(["write", "card"]);
  });

  it("shows a new word before asking for it", () => {
    const steps = startSteps(planLesson(input({ start: "all", next: [word(1), word(2)] })));
    expect(steps.map((s) => s.type)).toEqual(["learn", "learn", "card", "card"]);
  });
});

describe("after an answer", () => {
  it("goes on when a letter was right", () => {
    const steps = startSteps(planLesson(input({ due: [letter(90), letter(91)], next: [] })));
    expect(afterStep(steps, 0, true)).toBe(steps);
  });

  it("shows the right form straight after a missed review", () => {
    const steps = startSteps(planLesson(input({ due: [letter(90), letter(91)], next: [] })));
    expect(afterStep(steps, 0, false).map((s) => [s.type, s.item.itemId])).toEqual([
      ["write", "hira_90"], ["trace", "hira_90"], ["write", "hira_91"],
    ]);
  });

  it("teaches a letter missed in the check, and asks again later", () => {
    const steps = startSteps(planLesson(input({ start: "some", next: letters(2) })));
    expect(steps.map((s) => s.type)).toEqual(["check", "check"]);
    expect(afterStep(steps, 0, false).map((s) => [s.type, s.item.itemId])).toEqual([
      ["check", "hira_0"], ["meet", "hira_0"], ["trace", "hira_0"], ["check", "hira_1"], ["write", "hira_0"],
    ]);
  });

  it("stops checking after three misses in total, so nobody faces ten blanks", () => {
    let steps = startSteps(planLesson(input({ start: "some" })));
    for (let miss = 0; miss < 3; miss++) {
      const at = steps.findIndex((s) => s.type === "check" && s.item.itemId === `hira_${miss}`);
      steps = afterStep(steps, at, false, miss);
    }
    expect(steps.filter((s) => s.type === "check")).toHaveLength(3);
    expect(steps.filter((s) => s.type === "write")).toHaveLength(3);
  });
});

it("teaches hiragana before katakana, in the order of the kana chart, marked letters last", () => {
  const rows = [
    { id: "kata_a", type: "katakana", row: "a", romaji: "a" },
    { id: "hira_ki", type: "hiragana", row: "ka", romaji: "ki" },
    { id: "hira_o", type: "hiragana", row: "a", romaji: "o" },
    { id: "hira_ka", type: "hiragana", row: "ka", romaji: "ka" },
    { id: "hira_i", type: "hiragana", row: "a", romaji: "i" },
    { id: "hira_shi", type: "hiragana", row: "sa", romaji: "shi" },
    { id: "hira_sa", type: "hiragana", row: "sa", romaji: "sa" },
    { id: "hira_ga", type: "hiragana", row: "ga", romaji: "ga" },
    { id: "hira_n", type: "hiragana", row: "wa", romaji: "n" },
    { id: "hira_wo", type: "hiragana", row: "wa", romaji: "wo" },
    { id: "hira_wa", type: "hiragana", row: "wa", romaji: "wa" },
  ];
  expect(letterOrder(rows).map((r) => r.id)).toEqual([
    "hira_i", "hira_o", "hira_ka", "hira_ki", "hira_sa", "hira_shi", "hira_wa", "hira_wo", "hira_n", "hira_ga", "kata_a",
  ]);
});

it("gives an estimate that grows with the lesson and never says zero", () => {
  const five = estimateMinutes(planLesson(input()));
  const full = estimateMinutes(planLesson(input({ due: letters(12, 100) })));
  expect(five).toBeGreaterThanOrEqual(1);
  expect(full).toBeGreaterThan(five);
});
