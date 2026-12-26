import { describe, expect, it } from "vitest";
import { BASIC_ROWS, DAKUTEN_ROWS } from "@/lib/kana-groups";
import { n5Grammar } from "@/lib/data/n5-grammar";
import { everydayPoints } from "@/lib/everyday/points";
import type { Marked } from "@/lib/learn/status";
import { beginnerPoints } from "./beginner";
import { getPoint } from "./points";
import { buildPath, combinedMark, currentStage, newItems, stageMark, wordGroups, type PathInput } from "./progress";
import { STAGES } from "./stages";
import { talks } from "./talks";

const letters = (["hiragana", "katakana"] as const).flatMap((type) =>
  [...BASIC_ROWS, ...DAKUTEN_ROWS].map((row) => ({ id: `${type}_${row}`, character: row, type, row })));
const wordIds = new Map(STAGES.flatMap((s) => s.words).map((word) => [word, `id:${word}`]));
const input = (over: Partial<PathInput> = {}): PathInput => ({
  knowsKana: false, letters, wordIds, written: new Set(), studied: new Set(), marks: new Map(), ...over,
});
const marks = (...ids: string[]) => new Map<string, Marked>(ids.map((id) => [id, "mastered"]));
const at = (over?: Partial<PathInput>) => currentStage(buildPath(input(over)))?.stage.number;

describe("the stages", () => {
  it("are numbered in order", () => {
    expect(STAGES.map((s) => s.number)).toEqual(Array.from({ length: 32 }, (_, i) => i + 1));
  });

  it("teach every kana row, word and pattern once", () => {
    for (const script of ["hiragana", "katakana"]) {
      const rows = STAGES.flatMap((s) => (s.letters?.script === script ? s.letters.rows : []));
      expect(rows.toSorted()).toEqual([...BASIC_ROWS, ...DAKUTEN_ROWS].toSorted());
    }
    const words = STAGES.flatMap((s) => s.words);
    expect(new Set(words).size).toBe(words.length);
    const patterns = STAGES.flatMap((s) => s.patterns);
    expect(patterns.toSorted()).toEqual([...n5Grammar, ...beginnerPoints, ...everydayPoints].map((p) => p.id).toSorted());
  });

  it("only use letters already taught, in the words of stages 1 to 5", () => {
    const rows: Record<string, string> = { a: "あいうえお", ka: "かきくけこ", sa: "さしすせそ", ta: "たちつてと", na: "なにぬねの", ha: "はひふへほ", ma: "まみむめも", ya: "やゆよ", ra: "らりるれろ", wa: "わをん" };
    let known = "";
    for (const stage of STAGES.slice(0, 5)) {
      known += stage.letters!.rows.map((row) => rows[row]).join("");
      for (const word of stage.words) expect([...word.split("/")[1]].filter((c) => !known.includes(c)), word).toEqual([]);
    }
  });

  it("have patterns, a conversation and words from stage 9 on", () => {
    for (const stage of STAGES.slice(8)) {
      expect(stage.patterns.length, stage.title).toBeGreaterThan(0);
      expect(stage.words.length, stage.title).toBeGreaterThan(0);
      expect(stage.talk, stage.title).toBeTruthy();
    }
    const ids = talks.map((talk) => talk.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((id) => !STAGES.some((s) => s.talk === id))).toEqual([]);
  });

  it("have at least two questions for each pattern, each with one gap and no repeated choice", () => {
    for (const id of STAGES.flatMap((s) => s.patterns)) {
      const { questions } = getPoint(id)!;
      expect(questions.length, id).toBeGreaterThanOrEqual(2);
      for (const q of questions) {
        expect(q.text.split("＿"), q.text).toHaveLength(2);
        expect(new Set([q.answer, ...q.wrong]).size, q.text).toBe(q.wrong.length + 1);
      }
    }
  });
});

describe("where a learner is", () => {
  it("starts at stage 1, or after the letters for someone who reads kana", () => {
    expect(at()).toBe(1);
    expect(at({ knowsKana: true })).toBe(9);
  });

  it("moves on when a check is passed, and past everything before it", () => {
    expect(at({ marks: marks(stageMark(1)) })).toBe(2);
    expect(at({ marks: marks(stageMark(12)) })).toBe(13);
    expect(at({ marks: marks(...STAGES.map((s) => stageMark(s.number))) })).toBeUndefined();
  });

  it("does not move on for a check that was not passed", () => {
    expect(at({ marks: new Map([[stageMark(1), "reviewing"]]) })).toBe(1);
  });

  const wordsOf = (stage: number) => new Set(STAGES[stage - 1].words.map((word) => `id:${word}`));

  it("moves on from a letter stage without a check once its letters and words are learned", () => {
    const written = new Set(["hiragana_a", "hiragana_ka"]);
    expect(at({ written })).toBe(1);
    expect(at({ written, studied: wordsOf(1) })).toBe(2);
    expect(at({ written: new Set(["hiragana_a"]), studied: wordsOf(1) })).toBe(1);
  });

  it("does not send someone back for words when they are already on later letters", () => {
    expect(at({ written: new Set(["hiragana_a", "hiragana_ka", "hiragana_sa"]) })).toBe(2);
    expect(at({ written: new Set(["hiragana_a", "hiragana_sa"]) })).toBe(1);
  });

  it("asks for combined letters as well before stage 6 is done", () => {
    const written = new Set(letters.filter((l) => l.type === "hiragana").map((l) => l.id));
    expect(at({ written })).toBe(6);
    expect(at({ written, marks: marks(combinedMark(6)), studied: wordsOf(6) })).toBe(7);
  });

  it("ticks off patterns marked before the path existed", () => {
    const path = buildPath(input({ knowsKana: true, marks: new Map([["n5_g001", "reviewing"], ["n5_g009", "unlearned"]]) }));
    const done = Object.fromEntries(path[8].lessons.map((l) => [l.id, l.done]));
    expect(done).toMatchObject({ n5_g001: true, n5_g009: false, words_1: false });
  });
});

describe("what the daily lesson teaches next", () => {
  it("goes through the current stage first: letters, then words", () => {
    const items = newItems(buildPath(input()), input(), new Set(["hiragana_a"]));
    expect(items.slice(0, 3)).toEqual([
      { kind: "kana", itemId: "hiragana_ka" },
      { kind: "word", itemId: "id:家/いえ" },
      { kind: "word", itemId: "id:駅/えき" },
    ]);
  });

  it("carries on into the next stage when the check is still waiting", () => {
    const stageOne = new Set(["hiragana_a", ...STAGES[0].words.map((w) => `id:${w}`)]);
    expect(newItems(buildPath(input()), input(), new Set([...stageOne, "hiragana_ka"]))[0]).toEqual({ kind: "kana", itemId: "hiragana_sa" });
  });

  it("leaves out words missing from the database", () => {
    const items = newItems(buildPath(input({ knowsKana: true })), { letters, wordIds: new Map() }, new Set());
    expect(items).toEqual([]);
  });
});

it("splits words into even lessons of ten or fewer", () => {
  expect(wordGroups(Array.from({ length: 21 }, String)).map((g) => g.length)).toEqual([7, 7, 7]);
  expect(wordGroups(["a"])).toEqual([["a"]]);
  expect(wordGroups([])).toEqual([]);
});

describe("the ways of studying", () => {
  const ids = (way: "steady" | "medium" | "hardcore" | null, kanji: string[] = [], over: Partial<PathInput> = {}) => {
    const given = input({ way, ...over });
    return newItems(buildPath(given), given, new Set(), kanji).map((item) => item.itemId);
  };
  const kanji = ["一", "二", "三"];

  it("keeps the old order for steady and for someone who picked nothing", () => {
    expect(ids("steady")).toEqual(ids(null));
    expect(ids(null)[0]).toBe("hiragana_a");
    expect(ids(null)).not.toContain("一");
  });

  it("starts steady kanji only after the last letter", () => {
    const list = ids("steady", kanji);
    const lastLetter = list.findLastIndex((id) => id.startsWith("katakana_") || id.startsWith("hiragana_"));
    expect(list.indexOf("一")).toBeGreaterThan(lastLetter);
  });

  it("takes both kana scripts together for medium, then kanji", () => {
    const list = ids("medium", kanji);
    expect(list.slice(0, 4)).toEqual(["hiragana_a", "katakana_a", "hiragana_ka", "katakana_ka"]);
    expect(list.indexOf("一")).toBeGreaterThan(list.indexOf("katakana_pa"));
    expect(new Set(list).size).toBe(list.length);
  });

  it("gives hardcore all three from the first lesson", () => {
    expect(ids("hardcore", kanji).slice(0, 5)).toEqual(["hiragana_a", "katakana_a", "hiragana_ka", "katakana_ka", "一"]);
  });

  it("does not finish a hiragana stage's words for someone who only learned katakana beside it", () => {
    const written = new Set(["hiragana_a", "hiragana_ka", "katakana_a", "katakana_ka"]);
    expect(at({ way: "medium", written })).toBe(1);
    expect(ids("medium", [], { written })).toContain("id:家/いえ");
  });

  it("asks nothing of the letters from someone who reads kana", () => {
    const list = ids("hardcore", kanji, { knowsKana: true });
    expect(list.some((id) => id.includes("kana_"))).toBe(false);
    expect(list).toContain("一");
  });
});

it("sends someone who passed the skip test to the stages about real talk", () => {
  expect(at({ allDone: true })).toBe(25);
  expect(at({ allDone: true, marks: marks(stageMark(32)) })).toBeUndefined();
});

it("has five quick reply messages for every stage that plays the game", async () => {
  const { messages } = await import("@/lib/practice/messages");
  for (const stage of STAGES.filter((s) => s.game === "quick-reply")) expect(messages.filter((m) => m.stage === stage.number), stage.title).toHaveLength(5);
});
