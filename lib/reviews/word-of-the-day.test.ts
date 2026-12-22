import { describe, expect, it } from "vitest";
import { addDays } from "./schedule";
import { DAILY_WORDS, pickDailyWord } from "./word-of-the-day";

describe("the word of the day", () => {
  it("is the same all day and different the next day", () => {
    const none = new Set<string>();
    expect(pickDailyWord("2026-12-22", none)).toBe(pickDailyWord("2026-12-22", none));
    expect(pickDailyWord("2026-12-23", none)).not.toBe(pickDailyWord("2026-12-22", none));
  });

  it("skips words the learner has already met", () => {
    const usual = pickDailyWord("2026-12-22", new Set());
    const next = pickDailyWord("2026-12-22", new Set([usual.word]));
    expect(next.word).not.toBe(usual.word);
  });

  it("never repeats for a learner who comes every day", () => {
    const met = new Set<string>();
    for (let i = 0; i < DAILY_WORDS.length; i++) {
      const { word } = pickDailyWord(addDays("2026-12-22", i), met);
      expect(met.has(word)).toBe(false);
      met.add(word);
    }
  });

  it("still has a word for someone who has met them all", () => {
    expect(pickDailyWord("2026-12-22", new Set(DAILY_WORDS.map((d) => d.word)))).toBeDefined();
  });

  it("has every word once, with sentences in kana only", () => {
    expect(new Set(DAILY_WORDS.map((d) => d.word)).size).toBe(DAILY_WORDS.length);
    for (const d of DAILY_WORDS) expect(d.sentence).toMatch(/^[\u3040-\u30ff 、。]+$/);
  });
});
