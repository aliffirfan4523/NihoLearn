import { describe, expect, it } from "vitest";
import { cleanTown25, joinSaves, NEW_SAVE, same } from "./town25-save";

const save = (yen: number, bag = {}, flags = {}) => ({ yen, bag, flags });

describe("joining two devices", () => {
  it("adds up what each earned, spent and picked up", () => {
    const base = save(3000, { tea: 1 });
    expect(joinSaves(base, save(3200, { tea: 2 }), save(2500, { tea: 1, fish: 1 }))).toEqual(save(2700, { tea: 2, fish: 1 }));
  });

  it("keeps what either device found", () => {
    const flags = joinSaves(NEW_SAVE, save(3000, {}, { letters: ["あ"], met: { granny: 1 } }), save(3000, {}, { letters: ["い"], met: { boss: 2 } })).flags;
    expect(flags).toEqual({ letters: ["い", "あ"], met: { granny: 1, boss: 2 } });
  });

  it("takes the account's copy when nothing changed here, and this one when nothing changed there", () => {
    const base = save(3000, {}, { a: 1 });
    expect(joinSaves(base, base, save(10, {}, { b: 1 }))).toEqual(save(10, {}, { b: 1 }));
    expect(joinSaves(base, save(5, {}, {}), base)).toEqual(save(5, {}, {}));
  });

  it("does not mind the order of names, and refuses what is not a save", () => {
    expect(same({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(true);
    expect(cleanTown25({ yen: -1, bag: {}, flags: {} })).toBeNull();
    expect(cleanTown25({ yen: 1, bag: { tea: "2" }, flags: {} })).toBeNull();
    expect(cleanTown25(NEW_SAVE)).toEqual(NEW_SAVE);
  });
});
