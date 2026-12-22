import { describe, expect, it } from "vitest";
import { getStoryWord } from "./words";

describe("getStoryWord, used by reviews", () => {
  it("finds a story word that has no Vocabulary row", () => {
    expect(getStoryWord("story:七時")).toEqual({
      text: "七時",
      reading: "しちじ",
      meaning: "7 o’clock",
    });
  });

  it("keeps the two jobs of に apart", () => {
    expect(getStoryWord("story:に (time)")?.meaning).not.toBe(
      getStoryWord("story:に (place)")?.meaning
    );
  });

  it("returns null for anything else", () => {
    expect(getStoryWord("story:ぞう")).toBeNull();
    expect(getStoryWord("n5_v0001")).toBeNull();
  });
});
