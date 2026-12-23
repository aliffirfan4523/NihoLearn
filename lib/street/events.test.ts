import { describe, expect, it } from "vitest";
import { canTrace } from "@/lib/strokes/session";
import { datesOf, EVENTS, eventOn, talkOfEvent, yearFrom } from "@/lib/street/events";
import { cleanSave, finishEventTalk, keepStamp, START } from "@/lib/street/save";

describe("the year's events", () => {
  it("are on their days and not between them", () => {
    expect(eventOn("2026-12-23")?.id).toBe("christmas");
    expect(eventOn("2026-12-31")?.id).toBe("omisoka");
    expect(eventOn("2027-01-01")?.id).toBe("new-year");
    expect(eventOn("2027-01-08")).toBeNull();
    // The moon night moves from year to year.
    expect(eventOn("2026-09-25")?.id).toBe("tsukimi");
    expect(eventOn("2027-09-15")?.id).toBe("tsukimi");
    expect(eventOn("2027-09-25")).toBeNull();
    expect(eventOn("2040-09-20")).toBeNull();
  });

  it("never have two on one day", () => {
    for (let year = 2026; year <= 2032; year++) {
      const dates = EVENTS.map((event) => datesOf(event, year)!).sort();
      dates.slice(1).forEach(([from], i) => expect(from > dates[i][1], `${year} ${from}`).toBe(true));
    }
  });

  it("are listed from today, once each", () => {
    const coming = yearFrom("2026-12-23");
    expect(coming.map(({ event }) => event.id).slice(0, 3)).toEqual(["christmas", "omisoka", "new-year"]);
    expect(coming).toHaveLength(EVENTS.length);
  });

  it("have three turns to talk and a word that can be written", () => {
    for (const event of EVENTS) {
      expect(talkOfEvent(event), event.id).toHaveLength(3);
      for (const line of talkOfEvent(event)) {
        if ("answers" in line) expect(line.answers).toHaveLength(2);
        else expect(line.wrong, event.id).toHaveLength(2);
      }
      for (const letter of event.write.word) expect(canTrace(letter), `${event.id} ${letter}`).toBe(true);
    }
  });

  it("pay the talk once a day and each stamp once", () => {
    const [talked, first] = finishEventTalk(START, "miko", 3, "2027-01-02");
    expect(first.yen).toBe(200);
    expect(finishEventTalk(talked, "miko", 3, "2027-01-02")[1].already).toBe(true);
    const [stamped, gain] = keepStamp(talked, "new-year-2027");
    expect(gain.yen).toBe(500);
    expect(keepStamp(stamped, "new-year-2027")[1].already).toBe(true);
    expect(cleanSave(JSON.parse(JSON.stringify(stamped)))?.stamps).toEqual(["new-year-2027"]);
  });
});
