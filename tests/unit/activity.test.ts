import { describe, expect, it } from "vitest";
import { dailyActivity, localDay } from "@/lib/activity";

const KUALA_LUMPUR = -480; // Date.getTimezoneOffset() at UTC+8

describe("localDay", () => {
  it("uses the learner's calendar day, not the server's", () => {
    expect(localDay("2026-12-21T17:00:00Z", KUALA_LUMPUR)).toBe("2026-12-22");
    expect(localDay("2026-12-21T17:00:00Z", 0)).toBe("2026-12-21");
  });
});

describe("dailyActivity", () => {
  const now = new Date("2026-12-22T04:00:00Z"); // a Tuesday

  it("starts on a Sunday, ends today, and is empty without sessions", () => {
    const days = dailyActivity([], { weeks: 2, tzOffset: KUALA_LUMPUR, now });
    expect(days[0].date).toBe("2026-12-13");
    expect(days.at(-1)!.date).toBe("2026-12-22");
    expect(days.every((day) => day.minutes === 0)).toBe(true);
  });

  it("adds up the minutes of each day", () => {
    const sessions = [
      { date: "2026-12-21T17:00:00Z", durationMinutes: 3 },
      { date: "2026-12-22T01:00:00Z", durationMinutes: 4 },
      { date: "2020-01-01T00:00:00Z", durationMinutes: 99 },
    ];
    const days = dailyActivity(sessions, { weeks: 2, tzOffset: KUALA_LUMPUR, now });
    expect(days.filter((day) => day.minutes > 0)).toEqual([{ date: "2026-12-22", minutes: 7 }]);
  });
});
