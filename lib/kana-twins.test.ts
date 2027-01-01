import { describe, expect, it } from "vitest";
import { whichOne } from "./kana-twins";
import { buildLevelTest } from "./level-test";

describe("letters that sound alike", () => {
  it("are told apart by the letter each is made from", () => {
    expect([..."じぢずづジヂズヅ"].map(whichOne)).toEqual([..."しちすつシチスツ"].map((from) => `, the one made from ${from}`));
    expect(whichOne("し")).toBe("");
  });

  it("are asked for one at a time when the skip test asks for writing", () => {
    const kana = [..."じぢずづ"].map((character, i) => ({ id: String(i), character, romaji: i < 2 ? "ji" : "zu", type: "hiragana", row: "x" }));
    const written = buildLevelTest({ kana, words: [], kanji: [] }).steps.flatMap((s) => (s.type === "write" ? [s] : []));
    expect(written.length).toBeGreaterThan(0);
    for (const step of written) expect(step.prompt).toBe(`${step.romaji}${whichOne(step.character)}, in hiragana`);
    expect(new Set(written.map((s) => s.prompt)).size).toBe(written.length);
  });
});
