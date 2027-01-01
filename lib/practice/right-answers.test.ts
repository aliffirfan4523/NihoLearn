// Quiz answers: a wrong one is never marked right, and a right one is never offered as wrong.
import { describe, expect, it } from "vitest";
import otherReadings from "@/lib/data/other-readings.json";
import { examKanjiMeaning, examKanjiReading, examWord } from "./exam";
import { matchesWord, readingStep, recallStep, wordStep, type QuizWord } from "./words";

const word = (id: string, japanese: string, reading: string, meaning: string): QuizWord => ({ id, word: japanese, reading, meaning });
const meet = word("1", "会う", "あう", "to meet, to see");
const see = word("2", "見る", "みる", "to see, to look");
const up = word("3", "上", "うえ", "above (up, top, etc.), over, on top of");
const blow = word("4", "吹く", "ふく", "to blow (wind, etc.)");
const cold = word("5", "寒い", "さむい", "cold (in reference to weather)");
const chill = word("6", "冷たい", "つめたい", "cold (things, people)");
const flu = word("7", "風邪", "かぜ", "cold, flu");
const house = word("8", "家", "いえ", "house, home");
const home = word("9", "うち", "うち", "home; house; my place");
const all = [meet, see, up, blow, cold, chill, flu, house, home];

describe("typing a word from its meaning", () => {
  const takes = (asked: QuizWord, typed: string) => matchesWord(typed, recallStep(asked, all));

  it("does not take a word that only shares part of the meaning", () => {
    expect(takes(meet, "miru")).toBe(false);
    expect(takes(up, "fuku")).toBe(false);
    expect(takes(cold, "tsumetai")).toBe(false);
    expect(takes(cold, "kaze")).toBe(false);
    expect(takes(flu, "samui")).toBe(false);
  });

  it("takes a word that covers the whole meaning", () => {
    expect(takes(house, "uchi")).toBe(true);
  });
});

describe("choosing", () => {
  it("never offers another word that means the same, whatever the notes in brackets", () => {
    const gift = word("10", "贈り物", "おくりもの", "a gift; a present");
    const present = word("11", "プレゼント", "プレゼント", "present, gift");
    expect(wordStep(gift, [present, see, blow, house], "meaning").options).not.toContain("present, gift");
  });

  it("leaves する and notes out of a reading", () => {
    const marry = word("18", "結婚", "けっこん (する)", "marriage");
    const worry = word("19", "心配", "しんぱいする", "worry");
    expect(readingStep(marry, [worry]).answer).toBe("けっこん");
    expect(readingStep(marry, [worry]).options).toContain("しんぱい");
  });

  it("never offers another true reading of the word as wrong", () => {
    const day = word("12", "一日", "いちにち", "one day");
    const others = [word("13", "一日", "ついたち", "first of the month"), word("14", "一", "いち", "one"), word("15", "二人", "ふたり", "two people"), word("16", "先", "さき", "ahead"), word("17", "月日", "つきひ", "time")];
    for (let i = 0; i < 20; i++) expect(readingStep(day, others, Math.random, otherReadings).options).not.toContain("ついたち");
    expect(otherReadings["角"]).toContain("かく");
  });
});

describe("the mock exam", () => {
  const kanji = ["生", "正", "活", "山", "川", "口", "一", "人"].map((character) => ({ character, meaning: character }));
  kanji[0].meaning = "life";
  kanji[2].meaning = "living, life";

  it("asks a dictionary reading, and offers no other reading of that kanji", () => {
    for (let i = 0; i < 40; i++) {
      const { options, answer } = examKanjiReading(kanji[3], kanji);
      expect(answer).toBe("やま");
      expect(options).toContain("やま");
      expect(options).toHaveLength(4);
      expect(options.filter((o) => ["サン", "セン"].includes(o))).toEqual([]);
    }
  });

  it("offers one meaning that fits", () => {
    for (let i = 0; i < 40; i++) expect(examKanjiMeaning(kanji[0], kanji).options).not.toContain("living, life");
    const words = [["to meet", "to see"], ["to see", "to look"], ["dog"], ["cat"], ["red"]].map((meaning) => ({ meaning }));
    for (let i = 0; i < 40; i++) {
      const { options, answer } = examWord(words[0], words);
      expect(answer).toBe("to meet, to see");
      expect(options).not.toContain("to see, to look");
    }
  });
});
