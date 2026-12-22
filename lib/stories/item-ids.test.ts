import { describe, expect, it } from "vitest";
import { itemIdsFor } from "./item-ids";
import { storyWords, textOf } from "./model";
import { getStory } from "./stories";

const words = storyWords(getStory("story_tama_me")!);
const w = (text: string) => words.find((x) => textOf(x) === text)!;

describe("itemIdsFor", () => {
  it("uses the Vocabulary row for the dictionary form, matching the reading", () => {
    const ids = itemIdsFor([w("わたし"), w("おきます")], [
      { id: "n5_v0715", word: "私", reading: "わたくし", level: "N5" },
      { id: "n5_v0714", word: "私", reading: "わたし", level: "N5" },
      { id: "n5_v0105", word: "起きる", reading: "おきる", level: "N5" },
    ]);
    expect(ids).toEqual({ "vocab:私|わたし": "n5_v0714", "vocab:起きる|おきる": "n5_v0105" });
  });

  it("prefers the easiest level when a word is listed twice", () => {
    const ids = itemIdsFor([w("ねこ")], [
      { id: "n3_x", word: "猫", reading: "ねこ", level: "N3" },
      { id: "n5_v0509", word: "猫", reading: "ねこ", level: "N5" },
    ]);
    expect(ids["vocab:猫|ねこ"]).toBe("n5_v0509");
  });

  it("still gives an id when the Vocabulary has no such row", () => {
    expect(itemIdsFor([w("ねこ"), w("七時")], [])).toEqual({
      "vocab:猫|ねこ": "story:ねこ",
      "story:七時": "story:七時",
    });
  });
});
