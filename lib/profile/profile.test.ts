import { describe, expect, it } from "vitest";
import { BASIC_ROWS } from "@/lib/kana-groups";
import { STAGES } from "@/lib/path/stages";
import { lastWeeks, runs, shadeOf } from "@/lib/profile/activity";
import { BADGES, badgesFor, firstBadges, type Totals } from "@/lib/profile/badges";
import { cleanName, pictureToStore, readPicture } from "@/lib/profile/pictures";

const today = "2026-12-23";
const on = (...days: string[]) => new Map(days.map((day) => [day, 1]));

describe("days in a row", () => {
  it("is nothing for someone new", () => expect(runs(on(), today)).toEqual({ current: 0, longest: 0 }));

  it("still stands before today's lesson", () => {
    expect(runs(on("2026-12-21", "2026-12-22"), today)).toEqual({ current: 2, longest: 2 });
    expect(runs(on("2026-12-21", "2026-12-22", today), today)).toEqual({ current: 3, longest: 3 });
  });

  it("keeps the longest one after a day off, in any order and across years", () => {
    expect(runs(on(today, "2026-01-02", "2025-12-31", "2026-01-01"), today)).toEqual({ current: 1, longest: 3 });
    expect(runs(on("2026-12-20", "2026-12-21"), today)).toEqual({ current: 0, longest: 2 });
  });
});

describe("the year of study", () => {
  it("has whole weeks from Monday and stops at today", () => {
    const weeks = lastWeeks(today, 53);
    expect(weeks).toHaveLength(53);
    expect(weeks[0]).toHaveLength(7);
    expect(weeks[52]).toEqual(["2026-12-21", "2026-12-22", today]);
    expect(lastWeeks("2026-12-27", 1)[0]).toHaveLength(7);
  });

  it("shades a day by its answers", () => {
    expect([undefined, 0, 9, 10, 29, 30, 500].map(shadeOf)).toEqual([0, 1, 1, 2, 2, 3, 3]);
  });
});

describe("badges", () => {
  const none: Totals = { hiragana: 0, katakana: 0, kanji: 0, words: 0, days: 0, longestRun: 0, answers: 0, stages: 0, shops: 0, stories: 0, friends: 0 };

  it("are not given for nothing, and count no further than their goal", () => {
    expect(badgesFor(none).some((badge) => badge.earned)).toBe(false);
    const badges = badgesFor({ ...none, days: 12 });
    expect(badges.find((b) => b.id === "week")).toMatchObject({ earned: true, done: 7 });
    expect(badges.find((b) => b.id === "month")).toMatchObject({ earned: false, done: 12 });
  });

  it("show the last ones earned and the closest open ones first", () => {
    const { first, rest } = firstBadges(badgesFor({ ...none, days: 90, hiragana: 5, words: 40 }));
    expect(first.map((b) => b.id)).toEqual(["month", "week", "firstLetter", "hundredDays", "words", "hiragana"]);
    expect(rest).toHaveLength(BADGES.length - 6);
    expect(firstBadges(badgesFor(none)).first).toHaveLength(6);
    const all = Object.fromEntries(Object.keys(none).map((key) => [key, 5000])) as unknown as Totals;
    expect(firstBadges(badgesFor(all)).first).toHaveLength(6);
  });

  it("can all be earned with what the app holds", () => {
    expect(BASIC_ROWS).toHaveLength(10);
    expect(BADGES.find((b) => b.id === "path")!.goal).toBe(STAGES.length);
  });
});

describe("the name and picture", () => {
  it("tidies names and refuses empty and very long ones", () => {
    expect(cleanName("  Aiko \n Tan ")).toBe("Aiko Tan");
    expect(cleanName("さくら")).toBe("さくら");
    for (const bad of ["", "   ", "\u202e", "x".repeat(31), 7, null]) expect(cleanName(bad)).toBeNull();
  });

  it("shows Tama for anyone who has not picked", () => {
    expect(readPicture(pictureToStore("samurai"))).toBe("samurai");
    for (const other of [null, "https://example.com/me.png", "town:nobody", "town:toString"]) expect(readPicture(other)).toBe("tama");
  });
});
