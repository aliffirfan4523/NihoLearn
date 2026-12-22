import { describe, expect, it } from "vitest";
import { KNOWN_STAGE, STAGE_DAYS, applyAnswer, addDays, dayStart, daysBetween, localDay, isDue, type ReviewState } from "./schedule";

const day = "2026-12-22";
const seen = (stage: number, lastDay: string, dueDay: string): ReviewState => ({ stage, lastDay, dueDay, learned: true });

describe("a new item", () => {
  it("comes back tomorrow after it is written from memory", () => {
    expect(applyAnswer(null, { correct: true, day })).toEqual({ stage: 0, lastDay: day, dueDay: "2026-12-23", learned: true });
  });

  it("comes back tomorrow, and is not learned, after a miss", () => {
    expect(applyAnswer(null, { correct: false, day })).toEqual({ stage: 0, lastDay: day, dueDay: "2026-12-23", learned: false });
  });

  it("waits longer when the learner already knew it before being taught", () => {
    expect(applyAnswer(null, { correct: true, day, alreadyKnew: true }).dueDay).toBe("2026-12-25");
  });
});

describe("a due item", () => {
  it("waits longer each time it is remembered", () => {
    let state = applyAnswer(null, { correct: true, day });
    const gaps: number[] = [];
    for (let i = 0; i < 9; i++) {
      const today = state.dueDay;
      state = applyAnswer(state, { correct: true, day: today });
      gaps.push(daysBetween(today, state.dueDay));
    }
    expect(gaps).toEqual([3, 7, 14, 30, 60, 120, 240, 240, 240]);
  });

  it("returns tomorrow after a miss, however long its gap was", () => {
    expect(applyAnswer(seen(5, "2026-10-23", day), { correct: false, day }).dueDay).toBe("2026-12-23");
  });

  it("after a miss, climbs back faster than a new item but not straight to its old gap", () => {
    const missed = applyAnswer(seen(5, "2026-10-23", day), { correct: false, day });
    const next = applyAnswer(missed, { correct: true, day: missed.dueDay });
    const gap = daysBetween(missed.dueDay, next.dueDay);
    expect(gap).toBeGreaterThan(3);
    expect(gap).toBeLessThan(60);
  });

  it("stays learned after a miss, so an open shop never closes", () => {
    expect(applyAnswer(seen(2, "2026-12-15", day), { correct: false, day }).learned).toBe(true);
  });
});

describe("a missed day", () => {
  it("costs nothing: remembering a day late still moves on", () => {
    const late = applyAnswer(seen(1, "2026-12-18", "2026-12-21"), { correct: true, day });
    expect(daysBetween(day, late.dueDay)).toBe(7);
  });

  it("counts a long gap in the learner's favour", () => {
    // Due after 3 days, remembered after 20: a 7-day gap would be shorter than the one just survived.
    const late = applyAnswer(seen(1, "2026-12-02", "2026-12-05"), { correct: true, day });
    expect(daysBetween(day, late.dueDay)).toBe(14);
  });

  it("does not leap more than two steps after one lucky answer", () => {
    const late = applyAnswer(seen(0, "2026-01-01", "2026-01-02"), { correct: true, day });
    expect(late.stage).toBe(2);
  });

  it("keeps an unanswered item due, unchanged, for as long as it takes", () => {
    const waiting = seen(1, "2026-12-02", "2026-12-05");
    expect(isDue(waiting.dueDay, "2026-12-04")).toBe(false);
    expect(isDue(waiting.dueDay, "2026-12-05")).toBe(true);
    expect(isDue(waiting.dueDay, "2027-03-01")).toBe(true);
  });
});

describe("extra practice before an item is due", () => {
  it("does not push the next review back", () => {
    const state = seen(2, "2026-12-20", "2026-12-27");
    expect(applyAnswer(state, { correct: true, day })).toEqual(state);
  });

  it("marks a letter learned when it is written right after a miss, but still returns it tomorrow", () => {
    const missed = applyAnswer(null, { correct: false, day });
    expect(applyAnswer(missed, { correct: true, day })).toEqual({ ...missed, learned: true });
  });

  it("brings the item back tomorrow when practice shows it was forgotten", () => {
    expect(applyAnswer(seen(3, "2026-12-20", "2027-01-03"), { correct: false, day }).dueDay).toBe("2026-12-23");
  });
});

describe("days", () => {
  it("uses the learner's own midnight", () => {
    // 17:30 UTC on the 22nd is already 01:30 on the 23rd in Kuala Lumpur (offset -480).
    const now = new Date("2026-12-22T17:30:00Z");
    expect(localDay(now, -480)).toBe("2026-12-23");
    expect(localDay(now, 0)).toBe("2026-12-22");
    expect(dayStart("2026-12-23", -480).toISOString()).toBe("2026-12-22T16:00:00.000Z");
  });

  it("round-trips a day through its start instant", () => {
    for (const offset of [-840, -480, 0, 300, 720]) {
      expect(localDay(dayStart("2026-03-01", offset), offset)).toBe("2026-03-01");
    }
  });

  it("crosses months and leap days", () => {
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(daysBetween("2026-12-31", "2027-01-02")).toBe(2);
  });
});

it("calls an item known once its gap reaches three weeks", () => {
  expect(STAGE_DAYS[KNOWN_STAGE]).toBeGreaterThanOrEqual(21);
  expect(STAGE_DAYS[KNOWN_STAGE - 1]).toBeLessThan(21);
});
