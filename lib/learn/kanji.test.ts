import { describe, expect, it } from "vitest";
import readings from "@/lib/data/kanji-readings.json";
import { cardReading, getKanjiStrokes, listReadings } from "./kanji";

it("joins the reading columns without repeats", () => {
  expect(listReadings('["ひ","にち"]', '["にち","か"]')).toEqual(["ひ", "にち", "か"]);
  expect(listReadings(null, "not json")).toEqual([]);
});

it("puts one kun and one on reading on a review card", () => {
  expect(cardReading('["いきる","いかす"]', '["セイ","ショウ"]')).toBe("いきる、セイ");
  expect(cardReading("[]", '["イ","エ"]')).toBe("イ");
  expect(cardReading('["はた","はたけ"]', null)).toBe("はた");
});

it("has strokes for the 80 N5 kanji", async () => {
  const strokes = await getKanjiStrokes("n5");
  expect(Object.keys(strokes)).toHaveLength(80);
  expect(strokes["日"]).toHaveLength(4);
});

describe("readings on the daily lesson's kanji cards", () => {
  const cards: Partial<Record<string, string[]>> = readings;

  it("are Japanese readings, the everyday one among them, for N5 too", () => {
    expect(cards["一"]?.[0]).toBe("イチ、ひと(つ)");
    expect(cards["七"]?.[0]).toBe("なな、なな(つ)、シチ");
    expect(cards["万"]?.[0]).toBe("マン");
    expect(cards["九"]?.[0]).toBe("キュウ、ク、ここの(つ)");
    expect(cards["百"]?.[0]).toBe("ヒャク");
    expect(cards["後"]?.[0]).toMatch(/^あと/);
    expect(cards["食"]?.[0]).toMatch(/^た\(べる\)/);
  });
});
