import { describe, expect, it } from "vitest";
import { calendarLeaf, latest, releaseDate, releases } from "./whats-new";

describe("what's new", () => {
  it("lists real dates, newest first, with something under each", () => {
    const dates = releases.map((release) => release.date);
    expect(dates).toEqual([...new Set(dates)].sort().reverse());
    for (const { date, changes } of releases) {
      expect(new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10)).toBe(date);
      expect(changes.length).toBeGreaterThan(0);
    }
  });

  it("points Today at the newest change", () => {
    expect(latest.title).toBe(releases[0].changes[0].title);
    expect(releaseDate("2026-12-03")).toBe("3 December 2026");
  });

  it("tears off a calendar leaf with the Japanese weekday", () => {
    expect(calendarLeaf("2026-12-29")).toEqual({ month: "December 2026", number: 29, weekday: "火ようび", romaji: "kayoobi" });
  });

  it("offers Try it only on new things", () => {
    for (const change of releases.flatMap((release) => release.changes)) {
      if (change.href) expect(change.kind).toBe("new");
    }
  });
});
