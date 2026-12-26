import { describe, expect, it } from "vitest";
import { apartSteps, buildSteps, lessonDrills } from "./ways";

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

  it("mixes reading, hearing and saying into a lesson, each letter twice", () => {
    const drills = lessonDrills(vowels, vowels, vowels, words);
    const types = drills.map((d) => d.step.type);
    expect(types.slice(0, 5)).toEqual(Array(5).fill("type"));
    expect(types.slice(5, 10)).toEqual(["choice", "say", "choice", "say", "choice"]);
    expect(types.slice(10)).toEqual(["choice", "build"]);
    expect(lessonDrills([], vowels, vowels, words)).toEqual([]);
  });
});
