import { describe, expect, it } from "vitest";
import { dayOf, fillDays, startOfDay } from "./days";

// 17:00 UTC is already the next day in Malaysia.
const NOW = Date.parse("2026-12-24T17:00:00Z");

describe("Malaysian days", () => {
  it("turns over at 16:00 UTC", () => {
    expect(dayOf(NOW)).toBe("2026-12-25");
    expect(startOfDay(0, NOW).toISOString()).toBe("2026-12-24T16:00:00.000Z");
    expect(startOfDay(6, NOW).toISOString()).toBe("2026-12-18T16:00:00.000Z");
  });

  it("fills the days with nothing in them", () => {
    expect(fillDays([{ day: "2026-12-24", count: 4 }], 3, NOW)).toEqual([
      { day: "2026-12-23", count: 0 },
      { day: "2026-12-24", count: 4 },
      { day: "2026-12-25", count: 0 },
    ]);
  });
});
