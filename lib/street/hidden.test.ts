import { describe, expect, it } from "vitest";
import { canTrace } from "@/lib/strokes";
import { countFound, findLetter, hiddenIn, HIDING_PLACES } from "./hidden";
import { PEOPLE } from "./people";
import { FOUND_PAY, FOUND_ROW_PAY, START } from "./save";
import { MAPS, STREET } from "./street-map";
import { OUTSIDE, TOWN } from "./town";
import { moveCat, placeCat, type Cat, type Ground } from "./walk";

const DAY = "2026-12-22";
const NEXT = "2026-12-23";
const AREAS: Record<string, { ground: Ground; people: { x: number }[] }> = {
  street: { ground: STREET, people: PEOPLE.filter((p) => p.street === "street") },
  katakana: { ground: MAPS.katakana.ground, people: PEOPLE.filter((p) => p.street === "katakana") },
  kanji: { ground: MAPS.kanji.ground, people: PEOPLE.filter((p) => p.street === "kanji") },
  town: { ground: TOWN, people: OUTSIDE },
};

/** Everywhere Tama can stand, found by walking and jumping there. */
function standable(ground: Ground): Cat[] {
  const seen = new Map<string, Cat>();
  const open = [placeCat(ground, 20)];
  while (open.length) {
    const cat = open.pop()!;
    const key = `${Math.round(cat.x / 2)} ${cat.y}`;
    if (seen.has(key)) continue;
    seen.set(key, cat);
    for (const jump of [false, true]) {
      for (const way of [-1, 0, 1] as const) {
        let next = moveCat(ground, cat, { way, jump }, 0.05);
        for (let i = 0; i < 60 && !next.standing; i++) next = moveCat(ground, next, { way, jump: false }, 0.05);
        if (next.standing) open.push(next);
      }
    }
  }
  return [...seen.values()];
}

describe("hiding places", () => {
  it("hold every hiragana and katakana once, and each can be written", () => {
    const letters = HIDING_PLACES.flatMap((place) => place.letters);
    expect(new Set(letters).size).toBe(letters.length);
    expect(letters.filter((letter) => !canTrace(letter))).toEqual([]);
    expect(countFound(START)).toEqual({ found: 0, all: 142 });
    expect(countFound(START, "street").all).toBe(46);
    expect(countFound(START, "katakana").all).toBe(46);
  });

  for (const [area, { ground, people }] of Object.entries(AREAS)) {
    it(`can all be reached in the ${area}`, () => {
      const cats = standable(ground);
      for (const { id, spots } of HIDING_PLACES.filter((place) => place.area === area)) {
        for (const { x, stand } of spots) {
          expect(cats.some((cat) => Math.abs(cat.x - x) <= 3 && (stand === undefined || cat.y === stand)), `${id} at ${x}`).toBe(true);
          if (stand === undefined) expect(Math.min(...people.map((person) => Math.abs(person.x - x))), `${id}: room beside people`).toBeGreaterThanOrEqual(10);
        }
      }
    });
  }
});

describe("finding letters", () => {
  it("shows one letter in each place, and the next one tomorrow", () => {
    expect(hiddenIn("street", START, DAY).map((l) => l.character).join("")).toBe("あかさたなはまやらわ");
    const [one, gain] = findLetter(START, "house", "あ", DAY);
    expect(gain.yen).toBe(FOUND_PAY);
    expect(one).toMatchObject({ found: ["あ"], money: START.money + FOUND_PAY });
    expect(hiddenIn("street", one, DAY).some((l) => l.place === "house")).toBe(false);
    expect(findLetter(one, "house", "い", DAY)).toEqual([one, { yen: 0, points: 0, already: true }]);
    const tomorrow = hiddenIn("street", one, NEXT)[0];
    expect(tomorrow.character).toBe("い");
    // It has moved to the other spot.
    expect(tomorrow.x).not.toBe(hiddenIn("street", START, DAY)[0].x);
  });

  it("pays extra for the last letter of a row, and then the place stays empty", () => {
    const [done, gain] = findLetter({ ...START, found: ["や", "よ"] }, "bath", "ゆ", DAY);
    expect(gain).toMatchObject({ yen: FOUND_PAY + FOUND_ROW_PAY, row: ["や", "ゆ", "よ"] });
    expect(hiddenIn("street", done, NEXT).some((l) => l.place === "bath")).toBe(false);
    expect(countFound(done, "street").found).toBe(3);
  });
});
