import { describe, expect, it } from "vitest";
import { QUESTS } from "@/lib/street/quests/quests";
import { START, type TownSave } from "@/lib/street/save";
import { carry, standing } from "@/lib/town25-carry";
import { cleanTown25, NEW_SAVE } from "@/lib/town25-save";

const [quest, other] = QUESTS;
const street: TownSave = {
  ...START, rev: 9, money: 1200, bag: { tea: 2 }, wearing: null, friends: { granny: 8, kuroda: -3 }, home: { star: 100, curtain: null },
  found: ["あ"], heard: ["tanaka days-off"], stamps: ["new-year-2027"], day: "2026-12-25", did: ["job granny"],
  story: { now: quest.id, at: { [other.id]: 1 }, done: [quest.id] },
};

describe("copying the street into the town", () => {
  const got = carry(street, { yen: 3500, bag: { tea: 1 }, flags: { "friends.save": { friends: { granny: 2 }, day: "2026-12-24", did: ["job chef"] }, "letters.found": ["い"] } });

  it("adds money and things, and keeps the better of everything else", () => {
    expect(got.yen).toBe(4700);
    expect(got.bag).toEqual({ tea: 3 });
    expect(got.flags["friends.save"]).toEqual({ friends: { granny: 8, kuroda: -3 }, heard: ["tanaka days-off"], day: "2026-12-25", did: ["job granny"] });
    expect(got.flags["home.items"]).toEqual({ star: null, curtain: null });
    expect(got.flags["letters.found"]).toEqual(["い", "あ"]);
    expect(got.flags["events.stamps"]).toEqual(["new-year-2027"]);
    expect(got.flags.story_at).toEqual({ [`side-${quest.id}`]: quest.chapters.length, [`side-${other.id}`]: 1 });
    expect(cleanTown25(got)).not.toBeNull();
  });

  it("happens once, and never changes the street's save", () => {
    const before = structuredClone(street);
    expect(carry({ ...street, money: 9000 }, got)).toBe(got);
    carry(street, NEW_SAVE);
    expect(street).toEqual(before);
  });
});

describe("how a learner stands on both", () => {
  const town = { yen: 4000, bag: {}, flags: { "friends.save": { friends: { granny: 14, chef: 3 } }, "home.items": { carp: { x: 10, y: 20 }, star: null } } };

  it("is the street alone without a town", () => {
    expect(standing(street, null, true)).toBe(street);
    expect(standing(null, null, false)).toBeNull();
  });

  it("shows the better of both, and the money of the one played last", () => {
    const got = standing(street, town, true)!;
    expect(got.money).toBe(4000);
    expect(got.friends).toEqual({ granny: 14, kuroda: -3, chef: 3 });
    expect(got.home.star).toBe(100);
    expect(typeof got.home.carp).toBe("number");
    expect(standing(street, town, false)!.money).toBe(1200);
  });
});
