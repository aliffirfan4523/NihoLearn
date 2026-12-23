import { describe, expect, it } from "vitest";
import { skyOf, timeOf, weatherOf, type Weather } from "./sky";
import { skyTalk, SKY_LINES } from "./talks/weather";
import { OUTDOORS } from "./outdoors";

const at = (month: number, day: number, hour: number) => new Date(2027, month - 1, day, hour);
const seen = (month: number) => new Set(Array.from({ length: 28 * 8 }, (_, i) => weatherOf(at(month, 1 + Math.floor(i / 8), (i % 8) * 3))));

describe("the sky", () => {
  it("follows the clock", () => {
    expect([4, 5, 9, 10, 16, 17, 18, 19, 23].map((hour) => timeOf(at(4, 1, hour)))).toEqual(["night", "morning", "morning", "day", "day", "evening", "evening", "night", "night"]);
  });

  it("keeps one weather for three hours", () => {
    expect(weatherOf(at(1, 5, 9))).toBe(weatherOf(at(1, 5, 11)));
  });

  it("snows only in winter", () => {
    expect(seen(1)).toEqual(new Set<Weather>(["sunny", "cloudy", "rain", "snow"]));
    for (const month of [3, 4, 5, 6, 7, 8, 9, 10, 11]) expect(seen(month).has("snow"), `month ${month}`).toBe(false);
  });

  it("is talked about twice, politely or not, with three different replies", () => {
    for (const casual of [false, true]) {
      for (const weather of ["sunny", "cloudy", "rain", "snow"] as const) {
        for (const time of ["morning", "day", "evening", "night"] as const) {
          for (const line of skyTalk({ weather, time }, casual)) {
            expect(SKY_LINES).toContain(line.text.japanese);
            if (!("right" in line)) throw new Error("one reply should fit");
            const replies = [line.right, ...line.wrong];
            expect(new Set(replies.map((said) => said.japanese)).size).toBe(3);
            for (const said of [line.text, ...replies]) {
              expect(said.romaji).toMatch(/^[a-z ,.!?'-]+$/);
              expect(said.english).not.toBe("");
              expect(said.japanese.length, said.japanese).toBeLessThanOrEqual(30);
            }
          }
        }
      }
    }
    expect(skyOf(at(4, 1, 12)).time).toBe("day");
  });

  it("is only talked about outside", () => {
    expect(OUTDOORS.size).toBe(25);
    expect(OUTDOORS.has("kuroda")).toBe(false);
  });
});
