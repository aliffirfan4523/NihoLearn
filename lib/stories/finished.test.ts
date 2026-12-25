import { describe, expect, it } from "vitest";
import { finishedFrom } from "./finished";

const note = (storyId: string, score: number, total = 3) => JSON.stringify({ storyId, score, total });

describe("finished stories", () => {
  it("keeps the best go at each story", () => {
    expect(finishedFrom([note("a", 1), note("a", 3), note("a", 2), note("b", 0)])).toEqual({ a: { score: 3, total: 3 }, b: { score: 0, total: 3 } });
  });

  it("leaves out sessions that are not about a story", () => {
    expect(finishedFrom([null, "a walk", "{}", note("a", 1, 0)])).toEqual({});
  });
});
