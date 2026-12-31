import { describe, expect, it } from "vitest";
import { apartSteps, buildSteps, kanjiDrills, lessonDrills, matchStep, reviewDrills, wordDrills, wordsWith, wordTest } from "./ways";

const k = (character: string, romaji: string, row: string) => ({ character, romaji, row, type: "hiragana", itemId: `hira_${romaji}` });
const vowels = [k("あ", "a", "a"), k("い", "i", "a"), k("う", "u", "a"), k("え", "e", "a"), k("お", "o", "a")];
const words = [{ reading: "いえ", meaning: "house" }, { reading: "あめ", meaning: "rain" }, { reading: "あ", meaning: "ah" }];

describe("the ways to learn", () => {
  it("builds words only from letters already reached", () => {
    const steps = buildSteps(vowels, vowels, words, 5);
    expect(steps.map((s) => s.answer)).toEqual(["いえ"]);
    expect(steps[0].tiles).toEqual(expect.arrayContaining(["い", "え"]));
    expect(steps[0].tiles.length).toBeGreaterThan(2);
  });

  it("never offers a tile that sounds like one in the word", () => {
    const reached = [k("お", "o", "a"), k("を", "wo", "w"), k("じ", "ji", "z"), k("ぢ", "dji", "d"), k("か", "ka", "k")];
    for (let go = 0; go < 30; go++) {
      const [step] = buildSteps(reached, reached, [{ reading: "おじ", meaning: "uncle" }], 1);
      expect(step.tiles).not.toContain("を");
      expect(step.tiles).not.toContain("ぢ");
    }
  });

  it("sets a letter against its look-alikes, with four choices", () => {
    const steps = apartSteps([vowels[0]], vowels);
    expect(steps.map((s) => s.answer).sort()).toEqual(["あ", "お"]);
    for (const step of steps) expect(step.options).toHaveLength(4);
  });

  it("matches the letters, asks each another way, then reads real words", () => {
    const drills = lessonDrills(vowels, vowels, vowels, words);
    const types = drills.map((d) => d.step.type);
    expect(types[0]).toBe("match");
    expect(types.slice(1, 6)).toEqual(["type", "choice", "say", "type", "choice"]);
    // One look-alike, the one word these letters spell read, then built.
    expect(types.slice(6)).toEqual(["choice", "type", "build"]);
    expect(lessonDrills([], vowels, vowels, words)).toEqual([]);
  });

  it("asks each letter twice when there are too few to match", () => {
    const drills = lessonDrills(vowels.slice(0, 1), vowels, vowels, []);
    expect(drills.map((d) => d.step.type)).toEqual(["type", "choice", "choice"]);
  });

  const ka = [k("か", "ka", "ka"), k("き", "ki", "ka")];
  const mixed = [{ reading: "いえ", meaning: "house" }, { reading: "かお", meaning: "face" }, { reading: "かき", meaning: "persimmon" }, { reading: "あき", meaning: "autumn" }];

  it("puts words that read new and old letters together first", () => {
    for (let go = 0; go < 20; go++) {
      const picked = wordsWith(ka, [...vowels, ...ka], mixed).map((w) => w.reading);
      expect(picked.slice(0, 2).sort()).toEqual(["あき", "かお"]);
      expect(picked[2]).toBe("かき");
    }
  });

  it("reads the long mark once katakana is reached", () => {
    const kata = [k("コ", "ko", "ka"), k("ト", "to", "ta")].map((l) => ({ ...l, type: "katakana" }));
    expect(wordsWith(kata, kata, [{ reading: "コート", meaning: "coat" }]).map((w) => w.reading)).toEqual(["コート"]);
  });

  it("never joins two pairs that could be swapped, and needs three", () => {
    const step = matchStep([
      { japanese: "いえ", latin: "house" }, { japanese: "うち", latin: "house" },
      { japanese: "かお", latin: "face" }, { japanese: "あき", latin: "autumn" },
    ])!;
    expect(step.pairs).toHaveLength(3);
    expect([...step.order].sort()).toEqual(step.pairs.map((p) => p.latin).sort());
    expect(matchStep([{ japanese: "あ", latin: "a" }, { japanese: "い", latin: "i" }])).toBeUndefined();
  });

  const cards = [["いえ", "house"], ["かお", "face"], ["あき", "autumn"], ["えき", "station"], ["こえ", "voice"]]
    .map(([reading, meaning]) => ({ itemId: reading, text: reading, reading, meaning }));

  it("gives new words a match, a question each and two to build", () => {
    const drills = wordDrills(cards, vowels, mixed);
    expect(drills.map((d) => d.step.type)).toEqual(["match", "choice", "choice", "choice", "choice", "choice", "build", "build"]);
    expect(wordDrills([], vowels, mixed)).toEqual([]);
  });

  it("keeps wrong words and spare tiles to the word's own script", () => {
    const loan = [...mixed, { reading: "テスト", meaning: "test" }, { reading: "ドア", meaning: "door" }, { reading: "バス", meaning: "bus" }];
    for (let go = 0; go < 20; go++) {
      for (const { step } of wordDrills(cards, vowels, loan)) {
        const shown = step.type === "build" ? step.tiles : step.type === "choice" && step.sound ? step.options : [];
        expect(shown.join("")).not.toMatch(/[ァ-ヶ]/);
      }
    }
  });

  const kanji = [["一", "one", "イチ、ひと(つ)"], ["二", "two", "ニ、ふた(つ)"], ["三", "three", "サン、み(つ)"], ["日", "day, sun", "ひ、ニチ"], ["目", "eye", "め、モク"]]
    .map(([character, meaning, reading]) => ({ itemId: character, character, meaning, reading }));

  it("gives new kanji a match, a question each way and two readings", () => {
    const drills = kanjiDrills(kanji, kanji);
    expect(drills.map((d) => d.step.type)).toEqual(["match", "choice", "choice", "choice", "choice", "choice", "choice", "choice"]);
    const questions = drills.slice(1).map((d) => (d.step.type === "choice" ? d.step.question : ""));
    expect(questions.filter((q) => q === "How do you read it?")).toHaveLength(2);
    for (const { step } of drills.slice(1)) if (step.type === "choice") expect(step.options).toContain(step.answer);
    expect(kanjiDrills([], kanji)).toEqual([]);
    const [match] = drills;
    expect(match.step.type === "match" && match.step.pairs.find((p) => p.japanese === "一")?.say).toBe("イチ");
  });

  it("asks reviewed kanji again after the reviews", () => {
    expect(reviewDrills([], [], [], mixed, Math.random, kanji, kanji).map((d) => d.step.type)).toEqual(["match", "choice"]);
  });

  it("follows the reviews with no more than four questions", () => {
    const letters = [...vowels, ...ka];
    expect(reviewDrills(letters, cards, letters, mixed).map((d) => d.step.type)).toEqual(["match", "choice", "match", "type"]);
    expect(reviewDrills(letters, [], letters, mixed).map((d) => d.step.type)).toEqual(["match", "type", "build"]);
    expect(reviewDrills([], [], letters, mixed)).toEqual([]);
  });

  it("makes a word test of real words, the newest letters in half of them", () => {
    const test = wordTest(ka, [...vowels, ...ka], mixed);
    expect(test).toHaveLength(4);
    expect(new Set(test.map((s) => s.type))).toEqual(new Set(["type", "choice", "build"]));
  });
});
