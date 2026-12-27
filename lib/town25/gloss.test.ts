import { describe, expect, it } from "vitest";
import { gloss } from "./gloss";

const meaning = (word: string, line: string) => gloss(word, line).meaning;

describe("the meaning under each word in the town", () => {
  it("knows Tama's name", () => {
    expect(meaning("たま", "たま、おねがいが あります。")).toBe("Tama");
  });

  it("thanks the Kyoto and Osaka way", () => {
    expect(meaning("おおきに", "おおきに！")).toBe("thank you");
  });

  it("tells words written the same apart by their line", () => {
    expect(meaning("きを", "あついから、きを つけてね。")).toBe("care");
    expect(meaning("つけてね", "あついから、きを つけてね。")).not.toContain("put on");
    expect(meaning("きの", "きの はこ")).toContain("tree");
    expect(meaning("かいの", "かいの くびかざり")).toContain("shell");
    expect(meaning("かい", "おふろは「上」の かいです。")).toBe("floor");
    expect(meaning("ふく", "そっと ふく")).toBe("blow");
    expect(meaning("ふくを", "ふくを ぬいで ください。")).toBe("clothes");
    expect(meaning("こいに", "こいに えさを あげる")).toBe("carp");
    expect(meaning("こいです", "いろが こいです。")).toBe("dark");
    expect(meaning("かんじ", "ええ かんじ！")).toBe("feeling");
    expect(meaning("おきを", "おきを つけて。")).toBe("care");
    expect(meaning("とりに", "二人で とりに 来たら、お金は いらない。")).toBe("collect");
    expect(meaning("とりに", "ひとつは とりに あげました。")).toBe("bird");
    expect(meaning("かんじを", "はるさんは この まちで かんじを ならいました。")).toBe("kanji");
  });
});
