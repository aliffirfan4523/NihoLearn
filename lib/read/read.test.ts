import { describe, expect, it } from "vitest";
import { rubyOf, splitText, tidyText, TEXT_LENGTH } from "./read";

describe("reading a learner's own text", () => {
  it("puts small kana over the kanji only", () => {
    expect(rubyOf("食べ", "たべ")).toEqual([["食", "た"], ["べ"]]);
    expect(rubyOf("お金", "おかね")).toEqual([["お"], ["金", "かね"]]);
    expect(rubyOf("日本", "にほん")).toEqual([["日本", "にほん"]]);
    expect(rubyOf("ねこ", "ねこ")).toEqual([["ねこ"]]);
  });

  it("splits lines into words, with the dictionary form of each", async () => {
    const [first, second] = await splitText("水を飲みました。\n\nCats! 猫");
    expect(first.map((p) => p.text).join("")).toBe("水を飲みました。");
    const drink = first.find((p) => p.text === "飲み")!;
    expect(drink).toMatchObject({ reading: "のみ", base: "飲む" });
    // Particles and marks are not looked up.
    expect(first.filter((p) => p.text === "を" || p.text === "。").map((p) => p.base)).toEqual([undefined, undefined]);
    expect(second.map((p) => p.text).join("")).toBe("Cats! 猫");
    expect(second.find((p) => p.text === "Cats")?.base).toBeUndefined();
  });

  it("refuses nothing to read, or too much", () => {
    expect(tidyText("  ねこ \r\n いぬ ")).toBe("ねこ \n いぬ");
    expect([tidyText("   "), tidyText("あ".repeat(TEXT_LENGTH + 1)), tidyText("only English"), tidyText(5)]).toEqual([null, null, null, null]);
  });
});
