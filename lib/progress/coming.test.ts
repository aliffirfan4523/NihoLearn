import { describe, expect, it } from "vitest";
import { comingUp } from "./coming";

const clock = { now: new Date("2026-12-27T10:00:00Z"), offset: 0 };
const at = (day: string) => new Date(`${day}T08:00:00Z`);

describe("reviews coming up", () => {
  it("counts seven days from today, with anything overdue counted today", () => {
    const days = comingUp([at("2026-12-20"), at("2026-12-27"), at("2026-12-28"), at("2027-01-02"), at("2027-01-03")], clock);
    expect(days.map((d) => d.count)).toEqual([2, 1, 0, 0, 0, 0, 1]);
    expect(days.map((d) => d.name)).toEqual(["Today", "Tomorrow", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]);
  });

  it("follows the learner's own days", () => {
    // 20:00 UTC is already the 28th in Malaysia, eight hours ahead.
    const days = comingUp([new Date("2026-12-27T20:00:00Z")], { ...clock, offset: -480 });
    expect(days.map((d) => d.count).slice(0, 2)).toEqual([0, 1]);
  });
});
