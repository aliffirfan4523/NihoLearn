import { describe, expect, it } from "vitest";
import { buildCloze } from "./cloze";
import { pickOptions } from "./steps";
import { matchesKana, matchesSentence } from "./typing";

describe("pickOptions", () => {
  it("always holds the answer once and never repeats a choice", () => {
    for (let i = 0; i < 50; i++) {
      const options = pickOptions("cat", ["dog", "dog", "cat", "house", "tree", "sun"]);
      expect(options).toHaveLength(4);
      expect(new Set(options).size).toBe(4);
      expect(options).toContain("cat");
    }
  });
});

describe("typing", () => {
  it("accepts every common spelling of a sound", () => {
    expect(matchesKana(" SI ", { romaji: "shi", character: "し" })).toBe(true);
    expect(matchesKana("し", { romaji: "shi", character: "し" })).toBe(true);
    expect(matchesKana("chi", { romaji: "shi", character: "し" })).toBe(false);
  });

  it("accepts the keys that type ぢ and づ", () => {
    expect(["di", "ji"].map((typed) => matchesKana(typed, { romaji: "ji", character: "ぢ" }))).toEqual([true, true]);
    expect(["du", "dzu", "zu"].map((typed) => matchesKana(typed, { romaji: "zu", character: "ヅ" }))).toEqual([true, true, true]);
    // They are not other ways to type じ and ず.
    expect([matchesKana("di", { romaji: "ji", character: "じ" }), matchesKana("du", { romaji: "zu", character: "ず" })]).toEqual([false, false]);
  });

  it("compares sentences by sound, not spacing or script", () => {
    const sentence = { japanese: "東京タワーに行きます。", reading: "とうきょう たわーに いきます。" };
    expect(matchesSentence("とうきょうタワーにいきます", sentence)).toBe(true);
    expect(matchesSentence("東京タワーに行きます。", sentence)).toBe(true);
    expect(matchesSentence("とうきょうにいきます", sentence)).toBe(false);
    expect(matchesSentence("", sentence)).toBe(false);
  });
});

describe("buildCloze", () => {
  const sentences = [
    { fullEnglish: "This is my house.", tokens: [{ text: "これ", meaning: "this" }, { text: "は", grammarHint: "Topic" }, { text: "いえ", meaning: "house" }, { text: "です", meaning: "is" }] },
    { fullEnglish: "I drink tea.", tokens: [{ text: "おちゃ", meaning: "tea" }, { text: "を", grammarHint: "Object" }, { text: "のみます", meaning: "to drink" }] },
    { fullEnglish: "I go to school.", tokens: [{ text: "がっこう", meaning: "school" }, { text: "へ", grammarHint: "To" }, { text: "いきます", meaning: "to go" }] },
  ];

  it("blanks a real word and never offers another word from the same sentence", () => {
    for (const step of buildCloze(sentences, 10)) {
      expect(step.text).toMatch(/＿.＿.＿/u);
      expect(step.text).not.toContain(step.answer);
      expect(step.options).toContain(step.answer);
      expect(step.options.filter((o) => o !== step.answer && step.text!.includes(o))).toEqual([]);
      expect(["は", "を", "へ", "です"]).not.toContain(step.answer);
    }
  });
});
