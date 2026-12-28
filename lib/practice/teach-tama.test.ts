import { describe, expect, it } from "vitest";
import { kanaPaths } from "@/lib/strokes";
import { attempts, explain, ROUND, startOf } from "./teach-tama";

const every = Object.keys(kanaPaths).map((character) => ({ character, romaji: character }));

/** The same numbers every run. */
function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

describe("teach Tama", () => {
  it("writes every stroke once, and goes wrong only the way it says", () => {
    const random = seeded(7);
    for (let i = 0; i < 400; i++) {
      for (const a of attempts(every, random)) {
        expect([...a.order].sort((x, y) => x - y)).toEqual(kanaPaths[a.character].map((_, n) => n));
        expect(a.order.some((stroke, n) => stroke !== n)).toBe(a.mark === "order");
        expect(a.backwards !== null).toBe(a.mark === "direction");
      }
    }
  });

  it("asks six different letters, two of each kind", () => {
    const round = attempts(every.filter((l) => "あいうえおか".includes(l.character)), seeded(3));
    expect(new Set(round.map((a) => a.character)).size).toBe(ROUND);
    for (const mark of ["right", "order", "direction"]) expect(round.filter((a) => a.mark === mark)).toHaveLength(2);
  });

  it("never swaps or turns round the small marks", () => {
    const random = seeded(11);
    const voiced = every.filter((l) => "がぎぐげございぱぴ".includes(l.character));
    for (let i = 0; i < 200; i++) {
      for (const a of attempts(voiced, random)) {
        const marks = a.character.normalize("NFD").includes("\u309A") ? 1 : a.character.normalize("NFD").includes("\u3099") ? 2 : 0;
        const first = kanaPaths[a.character].length - marks;
        expect(a.order.slice(first)).toEqual(a.order.map((_, n) => n).slice(first));
        if (a.backwards !== null) expect(a.backwards).toBeLessThan(first);
      }
    }
  });

  it("a one-stroke letter cannot have the wrong order", () => {
    const random = seeded(5);
    for (let i = 0; i < 50; i++) {
      for (const a of attempts(every.filter((l) => "しつくへ".includes(l.character)), random)) expect(a.mark).not.toBe("order");
    }
  });

  it("starts a turned stroke at its far end and says what happened", () => {
    const turned = attempts([{ character: "い", romaji: "i" }], () => 0.99).at(0)!;
    const a = { ...turned, mark: "direction" as const, order: [0, 1], backwards: 0 };
    expect(startOf(a, 0)).not.toEqual(startOf({ ...a, backwards: null }, 0));
    expect(explain(a)).toBe("I drew stroke 1 from the wrong end.");
    expect(explain({ ...a, mark: "order", order: [1, 0], backwards: null })).toBe("I swapped stroke 1 and stroke 2.");
  });
});
