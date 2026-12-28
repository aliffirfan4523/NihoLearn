import { describe, expect, it } from "vitest";
import { bestFirst, kanaSpelt, exactFirst, kanjiSearchWhere } from "./search";

const row = (word: string, reading: string, meaning: string) => ({ word, reading, meaning });
const rows = [
  row("映画館", "えいがかん", "movie theater, cinema"),
  row("暑い", "あつい", "hot (in reference to weather)"),
  row("ごちそうする", "ごちそうする", "to treat someone to something to eat"),
  row("食事", "しょくじ", "meal; eat out"),
  row("食べる", "たべる", "to eat"),
  row("飲む", "のむ; うがい", "to drink"),
];
const words = (query: string) => bestFirst(rows, query).map((r) => r.word);

describe("the order of word search results", () => {
  it("puts the word that means it before words that only have the letters", () => {
    // Among equals the order they came in stays: ごちそうする, then 食事.
    expect(words("eat")).toEqual(["食べる", "ごちそうする", "食事", "映画館", "暑い", "飲む"]);
    expect(words("Eat ")[0]).toBe("食べる");
  });
  it("puts the exact word or reading first", () => {
    expect(words("のむ")[0]).toBe("飲む");
    expect(words("食")[0]).toBe("食事");
  });
  it("keeps the order it was given among equals, and copes with signs in the search", () => {
    expect(words("(")).toHaveLength(6);
    expect(words("zzz")).toEqual(rows.map((r) => r.word));
  });
});

describe("searching with Latin letters", () => {
  it("spells the kana, and leaves English that spells none", () => {
    expect(kanaSpelt("Taberu")).toEqual(["たべる", "タベル"]);
    expect(kanaSpelt("eat")).toEqual([]);
    expect(kanaSpelt("a")).toEqual([]);
    expect(kanaSpelt("水")).toEqual([]);
  });

  it("puts the word that sounds so before words that only hold the letters", () => {
    const rows = [
      { word: "名前", reading: "なまえ", meaning: "name" },
      { word: "雨", reading: "あめ", meaning: "rain" },
    ];
    expect(bestFirst(rows, "ame").map((row) => row.word)).toEqual(["雨", "名前"]);
  });
});

describe("searching kanji", () => {
  const readings = (search: string) => kanjiSearchWhere(search).OR.flatMap((w) => ("onyomi" in w ? [w.onyomi!.contains] : []));

  it("looks for a reading in both kana, and in the kana Latin letters spell", () => {
    expect(readings("すい")).toContain('"スイ"');
    expect(readings("mizu")).toEqual(expect.arrayContaining(['"みず"', '"ミズ"']));
    expect(readings("スイ")).toContain('"すい"');
  });

  it("puts the kanji that means exactly that first", () => {
    const rows = [{ meaning: "water wheel" }, { meaning: "water; liquid" }];
    expect(exactFirst(rows, "Water")[0].meaning).toBe("water; liquid");
  });
});
