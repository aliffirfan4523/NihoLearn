import { describe, expect, it } from "vitest";
import { finishedFrom, nextStory } from "./finished";

const note = (storyId: string, score: number, total = 3) => JSON.stringify({ storyId, score, total });

describe("finished stories", () => {
  it("keeps the best go at each story", () => {
    expect(finishedFrom([note("a", 1), note("a", 3), note("a", 2), note("b", 0)])).toEqual({ a: { score: 3, total: 3 }, b: { score: 0, total: 3 } });
  });

  it("leaves out sessions that are not about a story", () => {
    expect(finishedFrom([null, "a walk", "{}", note("a", 1, 0)])).toEqual({});
  });
});

describe("the next story", () => {
  const list = [{ id: "a", level: "N5" }, { id: "b", level: "N5" }, { id: "c", level: "N4" }, { id: "d", level: "N5" }];
  const done = { score: 1, total: 1 };

  it("is the next one on the shelf that is not finished", () => {
    expect(nextStory(list, list[0], { b: done })?.id).toBe("d");
    expect(nextStory(list, list[3], {})?.id).toBe("a");
  });

  it("is nothing once the shelf is finished", () => {
    expect(nextStory(list, list[0], { b: done, d: done })).toBeNull();
  });
});
