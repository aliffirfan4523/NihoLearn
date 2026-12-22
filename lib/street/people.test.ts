import { describe, expect, it } from "vitest";
import { MONEY, sayPrice } from "@/lib/practice/till";
import { askable, askFor, findThing, lettersBefore, nextWant, PEOPLE } from "./people";
import { dealTalk, HOSTS, shopPrices, TURNS } from "./neighbours";
import { HIRAGANA_SHOPS } from "./shops";
import { HOUSES, STREET } from "./street-map";

const houses = (open: number) => HIRAGANA_SHOPS.map(({ id }, i) => ({ id, open: i < open }));

describe("townspeople", () => {
  it("ask only for things that are in a house, and no two for the same one", () => {
    const wants = PEOPLE.flatMap((p) => p.wants);
    expect(new Set(wants).size).toBe(wants.length);
    for (const word of wants) expect(findThing(word), word).toBeDefined();
  });

  it("stand clear of doors and crates", () => {
    for (const { x, id } of PEOPLE) {
      for (const house of HOUSES) expect(Math.abs(house.x - x), id).toBeGreaterThanOrEqual(15);
      for (const l of STREET.ledges.filter((l) => l.kind === "crate")) expect(x + 5 < l.x || x - 5 > l.x + l.width, id).toBe(true);
    }
  });

  it("has a job for someone who knows no letters yet, near the start", () => {
    const words = askable(houses(0));
    expect(nextWant(PEOPLE[0], words, {})).toBe("え");
    expect(PEOPLE.filter((p) => nextWant(p, words, {})).length).toBe(4);
    expect(nextWant(PEOPLE[4], words, {})).toBeNull();
    expect(lettersBefore(PEOPLE[4])).toBe("かきくけこ");
    expect(nextWant(PEOPLE[4], askable(houses(2)), {})).toBe("とけい");
    expect(nextWant(PEOPLE[5], askable(houses(1)), {})).toBe("すし");
  });

  it("goes through everything before asking again", () => {
    const words = askable(houses(10));
    const done: Record<string, number> = {};
    const asked = Array.from({ length: 5 }, () => {
      const want = nextWant(PEOPLE[1], words, done)!;
      done[want] = (done[want] ?? 0) + 1;
      return want;
    });
    expect(asked).toEqual(["かき", "いか", "さけ", "まめ", "かき"]);
  });

  it("asks strangers politely and friends casually", () => {
    expect(askFor(findThing("いか")!.thing)).toEqual({ japanese: "いかを ください。", romaji: "ika o kudasai", spoken: "いかをください。" });
    expect(askFor(findThing("いぬ")!.thing)).toMatchObject({ japanese: "いぬは どこですか。", romaji: "inu wa doko desu ka", spoken: "犬はどこですか。" });
    expect(askFor(findThing("いぬ")!.thing, true).japanese).toBe("いぬは どこ？");
    expect(askFor(findThing("いか")!.thing, true).japanese).toBe("いかを ちょうだい！");
  });
});

describe("hosts", () => {
  it("have three turns each, with three different replies", () => {
    for (const host of Object.values(HOSTS)) {
      if (host.game === "till") {
        expect(host.goods).toHaveLength(TURNS);
        for (const word of host.goods) expect(findThing(word), word).toBeDefined();
      } else {
        for (const talk of [host.polite, host.casual]) expect(talk).toHaveLength(TURNS);
        for (const { choices, right } of dealTalk([...host.polite, ...host.casual])) {
          expect(new Set(choices.map((c) => c.japanese)).size).toBe(3);
          expect(choices).toContain(right);
        }
      }
    }
  });

  it("ask prices that fit on the tray, ten coins at most", () => {
    const fewest = (yen: number) => [500, 100, 50, 10].reduce(({ left, n }, coin) => ({ left: left % coin, n: n + Math.floor(left / coin) }), { left: yen, n: 0 }).n;
    for (const open of [true, false]) {
      for (let i = 0; i < 200; i++) {
        const round = shopPrices(open);
        expect(new Set(round).size).toBe(TURNS);
        for (const price of round) {
          expect(price).toBeLessThan(MONEY[2]);
          expect(fewest(price)).toBeLessThanOrEqual(10);
          expect(sayPrice(price)).toMatch(/えん$/);
          if (!open) expect(price % 100).toBe(0);
        }
      }
    }
  });
});
