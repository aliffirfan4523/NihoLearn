import { describe, expect, it } from "vitest";
import { formatIssue, PER_DAY, PER_HOUR, PER_VISITOR_HOUR, takeTurn, tooMany } from "./server";

const NOW = Date.parse("2026-12-24T12:00:00Z");
const ago = (hours: number) => new Date(NOW - hours * 3_600_000).toISOString();

describe("formatIssue", () => {
  it("keeps the words inside a code block that they cannot close", () => {
    const { body } = formatIssue("hello @someone\n````\n![x](https://example.com/x.png)");
    expect(body).toContain("\n`````text\nhello @someone\n````\n![x](https://example.com/x.png)\n`````\n");
  });

  it("makes a short title from the first line", () => {
    expect(formatIssue("Add   dark mode\nplease").title).toBe("Suggestion: Add dark mode");
    expect(formatIssue("あ".repeat(80)).title).toBe(`Suggestion: ${"あ".repeat(60)}…`);
  });
});

describe("limits", () => {
  it("lets one visitor send a few an hour", () => {
    for (let i = 0; i < PER_VISITOR_HOUR; i++) expect(takeTurn("a", NOW)).toBe(true);
    expect(takeTurn("a", NOW)).toBe(false);
    expect(takeTurn("b", NOW)).toBe(true);
    expect(takeTurn("a", NOW + 3_600_001)).toBe(true);
  });

  it("stops everybody when the hour or the day is full", () => {
    expect(tooMany(Array(PER_HOUR - 1).fill(ago(0.5)), NOW)).toBe(false);
    expect(tooMany(Array(PER_HOUR).fill(ago(0.5)), NOW)).toBe(true);
    expect(tooMany(Array(PER_DAY).fill(ago(5)), NOW)).toBe(true);
    expect(tooMany(Array(PER_DAY).fill(ago(25)), NOW)).toBe(false);
  });
});
