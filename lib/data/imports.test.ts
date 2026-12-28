import { describe, expect, it } from "vitest";
import { correctWord } from "@/scripts/correct-word.mjs";
import { kanjiFields } from "@/scripts/kanji-fields.mjs";
import onkun from "./kanji-onkun.json";
import corrections from "./word-corrections.json";

const readings = (character: string) => {
  const { onyomi, kunyomi } = kanjiFields(character, "");
  return { on: JSON.parse(onyomi), kun: JSON.parse(kunyomi) };
};

describe("what a fresh import puts in the database", () => {
  it("gives kanji their dictionary readings, not loanwords or other words", () => {
    expect(readings("七")).toEqual({ on: ["シチ"], kun: ["なな", "ななつ", "なの"] });
    expect(readings("一").on).toEqual(["イチ", "イツ"]);
    expect(readings("一").kun).not.toContain("いっち");
  });

  it("writes on readings in katakana and kun readings in hiragana, for all 2,136", () => {
    const all = Object.entries(onkun as unknown as Record<string, [string[], string[]]>);
    expect(all).toHaveLength(2136);
    const odd = all.filter(([, [on, kun]]) => on.length + kun.length === 0 || on.some((r) => !/^[ァ-ヶー]+$/.test(r)) || kun.some((r) => !/^[ぁ-ゖー]+$/.test(r)));
    expect(odd).toEqual([]);
  });

  it("puts right the source list's mistakes, and only on the word they were written for", () => {
    const word = { id: "n2_v0001", level: "N2", word: "統計", reading: "とうけい", meaning: "scattering" };
    expect(correctWord(word).meaning).toBe("statistics");
    expect(correctWord({ ...word, word: "別の語", meaning: "kept" }).meaning).toBe("kept");
    const kanaOnly = Object.values(corrections as Record<string, { reading?: string }>).flatMap((c) => c.reading ?? []);
    expect(kanaOnly.filter((r) => /[一-鿿]/.test(r))).toEqual([]);
  });
});
