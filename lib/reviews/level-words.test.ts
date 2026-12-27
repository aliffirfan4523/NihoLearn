import { describe, expect, it } from "vitest";
import { levelWords } from "./level-words";

describe("the word of the day past N5", () => {
  it.each(["N4", "N3", "N2", "N1"] as const)("has at least ten %s days, each with its word in the sentence", (level) => {
    const words = levelWords(level);
    expect(words.length).toBeGreaterThanOrEqual(10);
    for (const word of words) {
      expect(word.sentence).toContain(word.word);
      expect(word.meaning).toBeTruthy();
    }
  });
});
