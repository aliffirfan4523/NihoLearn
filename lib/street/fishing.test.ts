import { describe, expect, it } from "vitest";
import { findRecording } from "@/lib/voices/recording";
import { canTrace } from "@/lib/strokes";
import { finishFishing, FISH_PAY, START } from "./save";
import { hearRound, HEAR_TURNS, writeRound, WRITE_TURNS } from "./fishing";
import { ROOM_THINGS } from "./rooms";
import { HIRAGANA_SHOPS, KATAKANA_SHOPS } from "./shops";

const all = new Set([...HIRAGANA_SHOPS, ...KATAKANA_SHOPS].flatMap((shop) => shop.letters));
const some = new Set([..."あいうえおかきくけこさしすせそ"]);

describe("hear and catch", () => {
  it.each([["no letter", new Set<string>()], ["three rows", some], ["all kana", all]])("has a fair round for someone who knows %s", (_, known) => {
    for (let i = 0; i < 100; i++) {
      const round = hearRound(known);
      expect(round).toHaveLength(HEAR_TURNS);
      for (const { bait, fish } of round) {
        expect(fish).toHaveLength(3);
        expect(fish).toContain(bait);
        expect(new Set(fish.map((f) => f.romaji)).size).toBe(3);
      }
    }
  });

  it("starts a beginner on single letters and moves on to words they can read", () => {
    expect(hearRound(new Set()).every(({ bait }) => bait.letter && "あいうえお".includes(bait.word))).toBe(true);
    for (const { bait } of hearRound(some)) {
      expect(bait.letter).toBeUndefined();
      expect([...bait.word].every((l) => some.has(l))).toBe(true);
    }
  });
});

describe("write and catch", () => {
  it.each([["no letter", new Set<string>()], ["three rows", some], ["all kana", all]])("only asks for what can be checked, knowing %s", (_, known) => {
    for (let i = 0; i < 100; i++) {
      const round = writeRound(known);
      expect(round).toHaveLength(WRITE_TURNS);
      expect(new Set(round.map((b) => b.word)).size).toBe(WRITE_TURNS);
      for (const { word } of round) expect([...word].every(canTrace)).toBe(true);
    }
  });
});

describe("sounds", () => {
  it("has a recording for every word on a fish", () => {
    for (const { id } of [...HIRAGANA_SHOPS, ...KATAKANA_SHOPS]) for (const { word } of ROOM_THINGS[id]) expect(findRecording("sora", word), word).not.toBeNull();
  });
});

describe("pay", () => {
  it("pays for each fish once a day for each game", () => {
    const [next, gain] = finishFishing(START, "hear", 4, "2026-12-23");
    expect(gain).toMatchObject({ yen: 4 * FISH_PAY, points: 1 });
    expect(finishFishing(next, "hear", 5, "2026-12-23")[1].already).toBe(true);
    expect(finishFishing(next, "write", 3, "2026-12-23")[1].yen).toBe(3 * FISH_PAY);
    expect(finishFishing(next, "hear", 5, "2026-12-24")[1].yen).toBe(5 * FISH_PAY);
  });

  it("can be tried again after a round with nothing caught", () => {
    const [next] = finishFishing(START, "hear", 0, "2026-12-23");
    expect(finishFishing(next, "hear", 2, "2026-12-23")[1].yen).toBe(2 * FISH_PAY);
  });
});
