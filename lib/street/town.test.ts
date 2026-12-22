import { describe, expect, it } from "vitest";
import { GOODS, LIKES } from "./goods";
import { TURNS } from "./neighbours";
import { STREET, STATION_X } from "./street-map";
import { OUTSIDE, PLACES, TOWN, TOWN_STATION_X } from "./town";
import { building } from "./town-art";
import { APOLOGY, ARGUMENTS, NERVE, TOWNSFOLK } from "./townsfolk";
import { groundAt } from "./walk";

describe("the town", () => {
  const buildings = [{ id: "station" as const, x: TOWN_STATION_X }, ...PLACES].map(({ id, x }) => ({ id, x, half: building(id).picture.width / 2 }));

  it("has buildings side by side on level ground", () => {
    buildings.forEach(({ id, x, half }, i) => {
      const next = buildings[i + 1];
      if (next) expect(x + half, id).toBeLessThan(next.x - next.half);
      expect(groundAt(TOWN, x - half + 1), id).toBe(groundAt(TOWN, x + half - 1));
    });
    expect(building("station").picture.width / 2 + STATION_X).toBeLessThan(STREET.width);
  });

  it("has people clear of buildings and crates, and within sight of the ends", () => {
    for (const { id, x } of OUTSIDE) {
      for (const b of buildings) expect(Math.abs(b.x - x), `${id} ${b.id}`).toBeGreaterThan(b.half + 5);
      for (const l of TOWN.ledges.filter((l) => l.kind === "crate")) expect(x + 6 < l.x || x - 6 > l.x + l.width, id).toBe(true);
      expect(TOWN.width - x).toBeGreaterThan(60);
    }
  });

  it("has everyone somewhere, once, with a gift they like that can be given", () => {
    const there = [...OUTSIDE.map(({ id }) => id), ...PLACES.flatMap(({ host, visitor }) => (visitor ? [host, visitor] : [host]))];
    expect(there.toSorted()).toEqual(Object.keys(TOWNSFOLK).toSorted());
    for (const liked of Object.values(LIKES)) expect(GOODS[liked].use).toBe("gift");
    for (const { goods, fixtures } of PLACES) expect(goods ?? fixtures).toHaveLength(3);
  });
});

describe("what people say", () => {
  const talks = Object.entries(TOWNSFOLK).flatMap(([id, { polite, casual }]) => [[`${id} polite`, polite], [`${id} casual`, casual]] as const);

  it("comes in threes, with three different replies", () => {
    for (const [name, talk] of talks) expect(talk, name).toHaveLength(TURNS);
    for (const { text, right, wrong } of [...talks.flatMap(([, talk]) => talk), ...ARGUMENTS, APOLOGY]) {
      expect(new Set([right, ...wrong].map((r) => r.japanese)).size, text.japanese).toBe(3);
      for (const said of [text, right, ...wrong]) {
        // Kana only: a beginner has to be able to sound it out.
        expect(said.japanese).toMatch(/^[\u3040-\u30ff、。！？… ]+$/);
        expect(said.romaji).toMatch(/^[a-z ,.!?'-]+$/);
      }
    }
  });

  it("never runs out in an argument", () => {
    expect(ARGUMENTS.length).toBeGreaterThanOrEqual(NERVE * 2 - 1);
  });
});
