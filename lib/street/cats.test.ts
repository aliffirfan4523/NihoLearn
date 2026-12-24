import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { catSpots, peopleSpots, streetSpots, townSpots } from "@/components/street/walk/spots";
import { bigCat, catStep, mapFace } from "@/lib/street/cat-art";
import { CAT_IDS, CATS, meowOf } from "@/lib/street/cats";
import { cleanSave, meetCat, START, walkAs } from "@/lib/street/save";
import { MAPS } from "@/lib/street/street-map";
import { isTown, TOWNS } from "@/lib/street/town";

describe("the other cats", () => {
  it("are eight, each with its own pictures", () => {
    expect(CATS.map((cat) => cat.id).sort()).toEqual([...CAT_IDS].sort());
    expect(new Set(CAT_IDS.map((id) => JSON.stringify(bigCat(id).layers))).size).toBe(8);
    expect(new Set(CAT_IDS.map((id) => JSON.stringify(catStep(id, "stand").layers))).size).toBe(8);
    expect(mapFace("koko").w).not.toBe(mapFace("kuro").w);
  });

  it("each have their own meow", () => {
    expect(CAT_IDS.filter((id) => !existsSync(`public${meowOf(id)}`))).toEqual([]);
    expect(new Set(CAT_IDS.map((id) => readFileSync(`public${meowOf(id)}`).toString("base64"))).size).toBe(8);
  });

  it("use no green", () => {
    const green = (fill: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(fill.slice(i, i + 2), 16));
      return g > r * 1.1 && g > b * 1.1;
    };
    const fills = CAT_IDS.flatMap((id) => [...bigCat(id).layers, ...catStep(id, "stand").layers].map((l) => l.fill));
    expect(fills.filter(green)).toEqual([]);
  });

  it("stand clear of everything else there is to do", () => {
    for (const cat of CATS) {
      const width = isTown(cat.area) ? TOWNS[cat.area].ground.width : MAPS[cat.area].ground.width;
      expect(cat.x).toBeLessThan(width);
      const others = isTown(cat.area)
        ? townSpots(cat.area, START)
        : [...streetSpots(cat.area, []), ...peopleSpots(cat.area, [], { done: {}, now: null }, null, START)];
      // Houses and places are wide: only their middles matter, where their doors are.
      const close = others.filter((spot) => Math.abs(spot.x - cat.x) < 7 + Math.min(spot.reach, 9)).map((spot) => spot.id);
      expect(close, `${cat.id} at ${cat.x}`).toEqual([]);
    }
  });

  it("can be walked as once met", () => {
    expect(walkAs(START, "tora")).toBe(START);
    const met = meetCat(START, "tora");
    expect(meetCat(met, "tora")).toBe(met);
    expect(walkAs(met, "tora").as).toBe("tora");
    expect(walkAs(walkAs(met, "tora"), null).as).toBeNull();
    expect(catSpots("town", walkAs(met, "tora")).map((spot) => spot.id)).toEqual(["cat-buchi"]);
  });

  it("are kept in the save, and nonsense is not", () => {
    expect(cleanSave({ ...START, cats: ["koko", "dog"], as: "koko" })).toMatchObject({ cats: ["koko"], as: "koko" });
    expect(cleanSave({ ...START, cats: [], as: "koko" })?.as).toBeNull();
    expect(cleanSave({ rev: 3 })).toMatchObject({ cats: [], as: null });
  });
});
