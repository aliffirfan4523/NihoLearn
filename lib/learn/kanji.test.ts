import { expect, it } from "vitest";
import { getKanjiStrokes, listReadings } from "./kanji";

it("joins the reading columns without repeats", () => {
  expect(listReadings('["ひ","にち"]', '["にち","か"]')).toEqual(["ひ", "にち", "か"]);
  expect(listReadings(null, "not json")).toEqual([]);
});

it("has strokes for the 80 N5 kanji", async () => {
  const strokes = await getKanjiStrokes("n5");
  expect(Object.keys(strokes)).toHaveLength(80);
  expect(strokes["日"]).toHaveLength(4);
});
