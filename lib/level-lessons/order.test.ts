import { describe, expect, it } from "vitest";
import { levelsToTeach, weave } from "./order";

describe("levelsToTeach", () => {
  it("starts after the level the learner passed", () => {
    expect(levelsToTeach("Passed N5")).toEqual(["N4", "N3", "N2", "N1"]);
    expect(levelsToTeach("Passed N4")).toEqual(["N3", "N2", "N1"]);
    expect(levelsToTeach("Passed N3")).toEqual(["N2", "N1"]);
    expect(levelsToTeach("Passed N2")).toEqual(["N1"]);
  });

  it("keeps the rest of N1 for someone who passed N1", () => {
    expect(levelsToTeach("Passed N1")).toEqual(["N1"]);
  });

  it("continues with N4 for anyone who has passed no level", () => {
    for (const value of ["Complete Beginner", "Some Hiragana", "Passed kana", ""]) {
      expect(levelsToTeach(value)).toEqual(["N4", "N3", "N2", "N1"]);
    }
  });
});

describe("weave", () => {
  it("puts a kanji after every fourth word", () => {
    expect(weave(["a", "b", "c", "d", "e"], ["一", "二"])).toEqual(["a", "b", "c", "d", "一", "e", "二"]);
  });

  it("carries on with whichever list is left", () => {
    expect(weave([], ["一", "二"])).toEqual(["一", "二"]);
    expect(weave(["a", "b"], [])).toEqual(["a", "b"]);
  });
});
