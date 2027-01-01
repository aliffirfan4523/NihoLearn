import { describe, expect, it } from "vitest";
import { countRound, KINDS, sayCount, sayDate, sayNumber, sayTime, tables, WAYS } from "./numbers";

describe("numbers, time, dates and counting", () => {
  it("says numbers with their sound changes", () => {
    expect([7, 14, 300, 608, 3000, 8100, 14000, 99999].map(sayNumber)).toEqual([
      "なな", "じゅうよん", "さんびゃく", "ろっぴゃくはち", "さんぜん", "はっせんひゃく", "いちまんよんせん", "きゅうまんきゅうせんきゅうひゃくきゅうじゅうきゅう",
    ]);
  });
  it("says the time", () => {
    expect([sayTime(4, 0), sayTime(7, 1), sayTime(9, 30), sayTime(12, 46)]).toEqual(["よじ", "しちじいっぷん", "くじさんじゅっぷん", "じゅうにじよんじゅうろっぷん"]);
  });
  it("says dates, with the irregular days", () => {
    expect([sayDate(4, 1), sayDate(7, 8), sayDate(9, 14), sayDate(1, 20), sayDate(12, 24), sayDate(3, 19)]).toEqual([
      "しがつついたち", "しちがつようか", "くがつじゅうよっか", "いちがつはつか", "じゅうにがつにじゅうよっか", "さんがつじゅうくにち",
    ]);
  });
  it("counts things", () => {
    expect([sayCount("人", 2), sayCount("人", 4), sayCount("本", 3), sayCount("匹", 6), sayCount("つ", 8), sayCount("枚", 4)]).toEqual(["ふたり", "よにん", "さんぼん", "ろっぴき", "やっつ", "よんまい"]);
    expect([sayCount("個", 6), sayCount("杯", 3), sayCount("冊", 8), sayCount("歳", 1), sayCount("回", 10)]).toEqual(["ろっこ", "さんばい", "はっさつ", "いっさい", "じゅっかい"]);
  });
  it("lays out how each kind is said", () => {
    for (const kind of KINDS) for (const table of tables(kind.value)) for (const row of table.rows) expect(row.said, `${table.title} ${row.shown}`).toBeTruthy();
    expect(tables("time")[1].rows.slice(-3).map((row) => row.said)).toEqual(["じゅうごふん", "さんじゅっぷん", "よんじゅうごふん"]);
    expect(tables("counting")).toHaveLength(10);
    expect(tables("dates")[1].rows.find((row) => row.shown === "20日")?.said).toBe("はつか");
  });

  it("makes ten questions, each with four different choices holding the answer", () => {
    for (const kind of KINDS)
      for (const way of WAYS)
        for (let i = 0; i < 30; i++) {
          const steps = countRound(kind.value, way.value);
          expect(steps).toHaveLength(10);
          expect(new Set(steps.map((s) => s.answer)).size).toBe(10);
          for (const step of steps) {
            expect(new Set(step.options).size).toBe(4);
            expect(step.options).toContain(step.answer);
            expect(Boolean(step.sound)).toBe(way.value === "listen");
          }
        }
  });

  it("has four choices even for the biggest numbers", () => {
    // The largest draw: 99 thousand.
    const [step] = countRound("numbers", "listen", 1, () => 0.999);
    expect(step.answer).toBe("99,000");
    expect(step.options).toHaveLength(4);
  });
});
