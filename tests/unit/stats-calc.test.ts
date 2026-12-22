import { describe, expect, it } from "vitest";
import { calculateUserStreakAndStats, readScore } from "@/lib/stats-calc";

const now = new Date("2026-12-22T12:00:00Z");
const session = (date: string, more = {}) => ({ date, durationMinutes: 5, level: "N5", ...more });
const kana = (score: number, total: number) =>
  session("2026-12-22T01:00:00Z", { level: "Kana", wordsReviewed: total, notes: JSON.stringify({ score, total }) });

describe("calculateUserStreakAndStats", () => {
  it("invents nothing for a new learner", () => {
    expect(calculateUserStreakAndStats([], 0, now)).toEqual({
      streak: 0,
      totalStudiedMinutes: 0,
      totalSessions: 0,
      kanaAttempts: 0,
      kanaAnswers: 0,
      kanaAccuracy: null,
    });
  });

  it("works out accuracy from the saved answers, weighted by how many there were", () => {
    const stats = calculateUserStreakAndStats([kana(1, 2), kana(8, 8)], 0, now);
    expect(stats.kanaAccuracy).toBe(90);
    expect(stats.kanaAnswers).toBe(10);
  });

  it("leaves accuracy unknown when no session saved a score", () => {
    const stats = calculateUserStreakAndStats([session("2026-12-22", { level: "Kana", wordsReviewed: 5 })], 0, now);
    expect(stats.kanaAttempts).toBe(1);
    expect(stats.kanaAccuracy).toBeNull();
  });

  it.each([
    ["today and yesterday", ["2026-12-22", "2026-12-21"], 2],
    ["yesterday, before studying today", ["2026-12-21", "2026-12-20"], 2],
    ["a missed day", ["2026-12-22", "2026-12-20"], 1],
    ["nothing since two days ago", ["2026-12-20", "2026-12-19"], 0],
    ["twice in one day", ["2026-12-22T01:00:00Z", "2026-12-22T02:00:00Z"], 1],
  ])("counts a streak with %s", (_, dates, streak) => {
    expect(calculateUserStreakAndStats(dates.map((date) => session(date)), 0, now).streak).toBe(streak);
  });
});

describe("readScore", () => {
  it.each([[null], ["felt easy today"], ['{"score":80}'], ['{"score":5,"total":0}'], ['{"score":9,"total":3}']])(
    "ignores notes without a usable score: %s",
    (notes) => expect(readScore(notes)).toBeNull()
  );
});
