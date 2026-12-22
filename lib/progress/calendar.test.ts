import { describe, expect, it } from "vitest";
import { monthAfter, monthBefore, monthGrid, monthName, readMonth } from "@/lib/progress/calendar";

const today = "2026-12-22";

describe("the study calendar", () => {
  it("starts December 2026 on a Tuesday", () => {
    const { days, skip } = monthGrid("2026-12");
    expect(skip).toBe(1);
    expect(days).toHaveLength(31);
  });

  it("knows leap years and months that start on Sunday", () => {
    expect(monthGrid("2028-02").days).toHaveLength(29);
    expect(monthGrid("2026-11").skip).toBe(6);
  });

  it("moves across years", () => {
    expect(monthAfter("2026-12")).toBe("2027-01");
    expect(monthAfter("2026-01")).toBe("2026-02");
    expect(monthBefore("2026-01")).toBe("2025-12");
  });

  it("ignores months that are not real or not here yet", () => {
    for (const asked of [undefined, "2026-13", "2027-01", "hello", ["2026-11"]]) expect(readMonth(asked, today)).toBe("2026-12");
    expect(readMonth("2026-11", today)).toBe("2026-11");
  });

  it("names the year only when it is another one", () => {
    expect(monthName("2026-12", today)).toBe("December");
    expect(monthName("2025-12", today)).toBe("December 2025");
  });
});
