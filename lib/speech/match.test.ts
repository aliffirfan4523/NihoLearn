import { describe, expect, it } from "vitest";
import { likeness, needsReading, replySaid, soundOf } from "@/lib/speech/match";
import { inKanji, readingsOf } from "@/lib/speech/reading";

const replies = [
  { japanese: "つぎの でんしゃに のります。", fits: true },
  { japanese: "つぎの でんしゃを のみます。", fits: false },
  { japanese: "つぎは わたしです。", fits: false },
];

describe("saying a reply", () => {
  it("ignores punctuation, spaces and katakana", () => {
    expect(soundOf("ラーメン、どう？")).toBe(soundOf("らーめん どう"));
    expect(likeness("あいう", "あいう")).toBe(1);
  });

  it("takes the reply that was said, and a fitting one that was heard a little wrong", () => {
    expect(replySaid([["つぎのでんしゃにのります"]], replies)).toBe(0);
    expect(replySaid([["つぎのでんしゃにのりまし"]], replies)).toBe(0);
    expect(replySaid([["つぎのでんしゃをのみます"]], replies)).toBe(1);
  });

  it("does not guess between two replies, or count a wrong one that was not clear", () => {
    expect(replySaid([["つぎのでんしゃにのみます"]], replies)).toBeNull();
    expect(replySaid([["つぎはわたしでした"]], replies)).toBeNull();
    expect(replySaid([["おはようございます"]], replies)).toBeNull();
    expect(replySaid([[""]], replies)).toBeNull();
  });

  it("goes by the likeliest guess that points to a reply", () => {
    expect(replySaid([["こんばんは"], ["つぎのでんしゃにのります"], ["つぎのでんしゃをのみます"]], replies)).toBe(0);
  });

  it("reads what a browser writes with kanji and figures", async () => {
    expect(needsReading("次の電車に乗ります")).toBe(true);
    expect(needsReading("はい、そうです。")).toBe(false);
    expect(inKanji("1500")).toBe("千五百");
    const readings = await readingsOf(["次の電車に乗ります。", "6時です", "私は学生です"]);
    expect(replySaid([[readings[0]]], replies)).toBe(0);
    expect(soundOf(readings[1])).toBe("ろくじです");
    expect(soundOf(readings[2])).toBe("わたしはがくせいです");
  });
});
