import { describe, expect, it } from "vitest";
import { FLOOR } from "./rooms";
import { cleanSave, START } from "./save";
import { HIRAGANA_SHOPS } from "./shops";
import { buyFurniture, footOf, freePlace, FURNITURE, FURNITURE_IDS, furnitureOf, layout, lettersToLearn, placed, putFurniture, reachPoints, stored, tamaRoom, TAMA_WIDTH, tilesFor, type Home } from "./tama-house";
import { furnitureArt } from "./tama-house-art";

const letters = HIRAGANA_SHOPS.map((shop) => shop.letters);
const upTo = (rows: number) => new Set(letters.slice(0, rows).flat());
const rich = { ...START, money: 5000 };

describe("the furniture", () => {
  it("uses only letters the street teaches, with something new in every row", () => {
    letters.forEach((_, i) => {
      const ready = (rows: number) => FURNITURE_IDS.filter((id) => lettersToLearn(id, upTo(rows)).length === 0).length;
      expect(ready(i + 1), `row ${i + 1}`).toBeGreaterThan(ready(i));
    });
    expect(FURNITURE_IDS.every((id) => lettersToLearn(id, upTo(10)).length === 0)).toBe(true);
    expect(new Set(FURNITURE_IDS.map((id) => furnitureOf(id).word)).size).toBe(FURNITURE_IDS.length);
  });

  it("can be spelled with the tiles, of which at most eight are shown", () => {
    for (const id of FURNITURE_IDS) {
      const tiles = tilesFor(id, upTo(10));
      expect(tiles.length).toBeLessThanOrEqual(8);
      for (const letter of FURNITURE[id].word) expect(tiles.filter((t) => t === letter).length).toBe([...FURNITURE[id].word].filter((l) => l === letter).length);
    }
  });
});

describe("buying", () => {
  it("takes the money once and puts the furniture in the box", () => {
    const bought = buyFurniture(rich, "chair");
    expect(bought.money).toBe(4700);
    expect(stored(bought.home)).toEqual(["chair"]);
    expect(buyFurniture(bought, "chair")).toBe(bought);
    expect(buyFurniture({ ...START, money: 299 }, "chair").home).toEqual({});
  });

  it("gives a place only to what is owned", () => {
    expect(putFurniture(rich, "chair", 100)).toBe(rich);
    expect(putFurniture(buyFurniture(rich, "chair"), "chair", 100).home).toEqual({ chair: 100 });
  });
});

describe("the room", () => {
  it("moves furniture aside when the place is taken, and never out of the room", () => {
    const home: Home = { desk: 100 };
    const x = freePlace(home, "chair", 100)!;
    expect(Math.abs(x - 100)).toBe(Math.ceil((furnitureArt("desk").width + furnitureArt("chair").width) / 2));
    // Pictures hang above the desk, and mats lie under it.
    expect(freePlace(home, "picture", 100)).toBe(100);
    expect(freePlace(home, "tatami", 100)).toBe(100);
    for (const id of FURNITURE_IDS) for (const wanted of [-50, 400]) {
      const at = freePlace({}, id, wanted)!;
      expect(at - furnitureArt(id).width / 2).toBeGreaterThanOrEqual(58);
      expect(at + furnitureArt(id).width / 2).toBeLessThanOrEqual(TAMA_WIDTH - 6);
    }
  });

  it("says so when it is full", () => {
    let home: Home = {};
    let left = 0;
    for (const id of FURNITURE_IDS.filter((f) => furnitureOf(f).on === "floor")) {
      const x = freePlace(home, id, 150);
      if (x === null) left++;
      else home = { ...home, [id]: x };
    }
    expect(left).toBeGreaterThan(0);
    const spans = placed(home).map((id) => [home[id]! - furnitureArt(id).width / 2, home[id]! + furnitureArt(id).width / 2]).sort((a, b) => a[0] - b[0]);
    spans.slice(1).forEach(([from], i) => expect(from).toBeGreaterThanOrEqual(spans[i][1]));
  });

  it("stands small things on whatever is under them", () => {
    expect(footOf({ teacup: 100 }, "teacup")).toBe(FLOOR);
    expect(footOf({ teacup: 100, kotatsu: 105 }, "teacup")).toBe(FLOOR - 12);
    expect(footOf({ teacup: 100, kotatsu: null }, "teacup")).toBe(FLOOR);
    expect(layout({ teacup: 100, kotatsu: 105, picture: 100 }).map(({ id }) => id)).toEqual(["picture", "kotatsu", "teacup"]);
  });

  it("lets Tama reach everything, also when it is all in one place", () => {
    for (const at of [60, 150, 282]) {
      const points = reachPoints(Object.fromEntries(FURNITURE_IDS.map((id) => [id, at])));
      expect(points).toHaveLength(FURNITURE_IDS.length);
      points.slice(1).forEach(({ x }, i) => expect(x - points[i].x).toBeGreaterThanOrEqual(6));
      expect(points[0].x).toBeGreaterThan(54);
      expect(points.at(-1)!.x).toBeLessThan(TAMA_WIDTH - 5);
    }
  });

  it("lets Tama stand on tables, not on plants", () => {
    expect(tamaRoom({ kotatsu: 105, maple: 200, box: null }).ledges).toEqual([{ x: 89, width: 32, y: FLOOR - 12 }]);
  });
});

describe("a stored house", () => {
  it("comes back, and only what makes sense is kept", () => {
    const save = { ...START, rev: 2, home: { chair: 100, desk: null } };
    expect(cleanSave(JSON.parse(JSON.stringify(save)))).toEqual(save);
    expect(cleanSave({ rev: 1, home: { sofa: 100, constructor: 90, chair: "x", desk: 9000, lamp: 120 } })!.home).toEqual({ chair: null, desk: null, lamp: 120 });
    // A save from before there was a house.
    expect(cleanSave({ rev: 1 })!.home).toEqual({});
    expect(cleanSave({ rev: 1, home: [1] })!.home).toEqual({});
  });
});
