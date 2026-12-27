import { describe, expect, it } from "vitest";
import { dictationRound } from "./dictation";
import { matchesSentence } from "./typing";

const said = (reading: string, typed: string) => matchesSentence(typed, { japanese: reading, reading });

describe("a dictation typed in romaji", () => {
  it("takes the sounds as they are said, particles included", () => {
    expect(said("わたしは がくせいです。", "watashi wa gakusei desu")).toBe(true);
    expect(said("わたしは がくせいです。", "watashiha gakuseidesu.")).toBe(true);
    expect(said("こうえんへ いきます。", "kouen e ikimasu")).toBe(true);
    expect(said("ほんを よみます。", "hon o yomimasu")).toBe(true);
  });
  it("takes doubled letters, ん and long katakana vowels", () => {
    expect(said("こんにちは", "konnichiwa")).toBe(true);
    expect(said("きっさてんで まっちゃ", "kissaten de matcha")).toBe(true);
    expect(said("コーヒーを のみます", "koohii o nomimasu")).toBe(true);
    expect(said("コーヒーを のみます", "ko-hi- wo nomimasu")).toBe(true);
    expect(said("きんようび", "kin'youbi")).toBe(true);
  });
  it("still refuses a sound that was not said", () => {
    expect(said("わたしは がくせいです。", "watashi wa sensei desu")).toBe(false);
    expect(said("きて", "kitte")).toBe(false);
    expect(said("おばさん", "obaasan")).toBe(false);
    expect(said("こんにちは", "konichiwa")).toBe(false);
    expect(said("ねこ", "")).toBe(false);
  });
});

describe("a dictation round", () => {
  const stored = [{ id: "a", japanese: "ねこです。", reading: "ねこです。", translation: "It is a cat." }];

  it("is ten different short sentences for every level", () => {
    for (const level of ["N5", "N4", "N3", "N2", "N1"] as const) {
      const round = dictationRound(level, []);
      expect(new Set(round.map((s) => s.japanese)).size).toBe(10);
      for (const s of round) {
        expect(s.reading.length).toBeLessThanOrEqual(50);
        expect(matchesSentence(s.reading, s)).toBe(true);
      }
    }
  });
  it("draws on the stored sentences too", () => {
    expect(dictationRound("N5", stored, 1000).map((s) => s.id)).toContain("a");
  });
});
