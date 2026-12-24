import { describe, expect, it } from "vitest";
import { higherLevel, levelBelow, levelMark, passedLevel, pastN5 } from "./level";
import { buildLevelTest, gradeTest, type TestAnswer, type TestPool } from "./level-test";

const pool: TestPool = {
  kana: ["hiragana", "katakana"].flatMap((type) =>
    Array.from({ length: 12 }, (_, i) => ({ id: `${type}${i}`, character: `${type[0]}${i}`, romaji: `r${i}`, type, row: "a" }))),
  words: Array.from({ length: 20 }, (_, i) => ({ id: `w${i}`, word: `語${i}`, reading: `よみ${i}`, meaning: `meaning ${i}` })),
  kanji: Array.from({ length: 10 }, (_, i) => ({ character: `k${i}`, meaning: `sign ${i}` })),
};

const answersFor = (target: "kana" | "N4", wrong: (kind: string, i: number) => boolean): TestAnswer[] => {
  const { items } = buildLevelTest(target === "kana" ? { ...pool, words: [], kanji: [] } : pool);
  const seen: Record<string, number> = {};
  return items.map((item) => {
    const group = item.kind === "kana" ? "kana" : "rest";
    seen[group] = (seen[group] ?? 0) + 1;
    return { ...item, correct: !wrong(group, seen[group]) };
  });
};

describe("levels", () => {
  it("reads only levels the test wrote", () => {
    expect(passedLevel(levelMark("N4"))).toBe("N4");
    for (const old of ["Complete Beginner", "Some Hiragana", "N4"]) expect(passedLevel(old)).toBeNull();
    expect(pastN5("Passed kana")).toBe(false);
    expect(pastN5("Passed N5")).toBe(true);
  });

  it("never goes down after a test", () => {
    expect(higherLevel("N3", "kana")).toBe("N3");
    expect(higherLevel(null, "N5")).toBe("N5");
    expect(levelBelow("N5")).toBe("kana");
    expect(levelBelow("kana")).toBeNull();
  });
});

describe("the skip test", () => {
  it("asks 11 kana, and 14 words and kanji for a level, saving nothing as it goes", () => {
    const test = buildLevelTest(pool);
    expect(test.steps).toHaveLength(25);
    expect(test.items.filter((i) => i.kind === "kana")).toHaveLength(11);
    expect(test.items.slice(0, 11).every((i) => i.kind === "kana")).toBe(true);
    expect(test.steps.filter((s) => s.type === "write")).toHaveLength(3);
    expect(test.steps.every((s) => s.type === "order" || !s.save)).toBe(true);
  });

  it("passes with a few misses and keeps them for reviews", () => {
    const result = gradeTest("N4", answersFor("N4", (group, i) => i <= (group === "kana" ? 2 : 3)))!;
    expect(result).toMatchObject({ kana: true, level: true });
    expect(result.missed).toHaveLength(5);
  });

  it("keeps only kana misses when the level is failed", () => {
    const result = gradeTest("N4", answersFor("N4", (group, i) => i <= (group === "kana" ? 1 : 4)))!;
    expect(result).toMatchObject({ kana: true, level: false });
    expect(result.missed.map((m) => m.kind)).toEqual(["kana"]);
  });

  it("changes nothing when the kana are failed", () => {
    expect(gradeTest("N4", answersFor("N4", (group, i) => group === "kana" && i <= 3))).toEqual({ kana: false, level: false, missed: [] });
  });

  it("will not mark half a test", () => {
    expect(gradeTest("kana", answersFor("kana", () => false).slice(1))).toBeNull();
    expect(gradeTest("N4", answersFor("kana", () => false))).toBeNull();
    const one = answersFor("kana", () => false)[0];
    expect(gradeTest("kana", Array.from({ length: 11 }, () => one))).toBeNull();
  });
});
