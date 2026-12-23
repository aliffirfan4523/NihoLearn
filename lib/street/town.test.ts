import { describe, expect, it } from "vitest";
import { GOODS, LIKES } from "./goods";
import { TURNS } from "./neighbours";
import { STREET, STATION_X } from "./street-map";
import { standable } from "./standable";
import { PLACES, TOWNS } from "./town";
import { building, sightArt } from "./town-art";
import { APOLOGY, ARGUMENTS, NERVE, TOWNSFOLK } from "./townsfolk";
import { groundAt } from "./walk";
import type { LookId } from "@/lib/street/people-art";
import people from "@/scripts/voices/people.json";

const VOICES: Record<LookId, { voice: string }> = people;

const ALL_TOWNS = Object.values(TOWNS);

describe.each(ALL_TOWNS)("$id", ({ ground, stationX, places, outside, sights }) => {
  const buildings = [{ id: "station" as const, x: stationX }, ...places].map(({ id, x }) => ({ id, x, half: building(id).picture.width / 2 }));
  const things = sights.map(({ art, x }) => ({ id: art, x, half: sightArt(art).width / 2 }));

  it("has buildings and sights side by side on level ground", () => {
    const all = [...buildings, ...things].sort((a, b) => a.x - b.x);
    all.forEach(({ id, x, half }, i) => {
      const next = all[i + 1];
      if (next) expect(x + half, id).toBeLessThan(next.x - next.half);
      expect(groundAt(ground, x - half + 1), id).toBe(groundAt(ground, x + half - 1));
      expect(x + half, id).toBeLessThan(ground.width - 30);
    });
  });

  it("has people clear of buildings and crates, and within sight of the ends", () => {
    for (const { id, x } of outside) {
      for (const b of buildings) expect(Math.abs(b.x - x), `${id} ${b.id}`).toBeGreaterThan(b.half + 5);
      for (const l of ground.ledges.filter((l) => l.kind === "crate")) expect(x + 6 < l.x || x - 6 > l.x + l.width, id).toBe(true);
      expect(ground.width - x).toBeGreaterThan(60);
    }
  });

  it("lets Tama climb onto every crate, plank and roof", () => {
    const seen = standable(ground);
    for (const { kind, x, y } of ground.ledges) expect(seen.some((cat) => cat.y === y && cat.x >= x - 2), `${kind} at ${x}`).toBe(true);
  });
});

describe("the towns", () => {
  it("fit the station beside the street", () => {
    expect(building("station").picture.width / 2 + STATION_X).toBeLessThan(STREET.width);
  });

  it("have everyone somewhere, once, with a gift they like that can be given", () => {
    const there = ALL_TOWNS.flatMap(({ outside, places }) => [...outside.map(({ id }) => id), ...places.flatMap(({ host, visitor }) => (visitor ? [host, visitor] : [host]))]);
    expect(there.toSorted()).toEqual(Object.keys(TOWNSFOLK).toSorted());
    for (const liked of Object.values(LIKES)) expect(GOODS[liked].use).toBe("gift");
    for (const { goods, fixtures } of PLACES) expect(goods ?? fixtures).toHaveLength(3);
  });

  it("give everyone in one place a voice of their own", () => {
    for (const { outside, places } of ALL_TOWNS) {
      const voices = [...outside.map(({ id }) => id), ...places.flatMap(({ host, visitor }) => (visitor ? [host, visitor] : [host]))].map((id) => VOICES[id].voice);
      expect(new Set(voices).size).toBe(voices.length);
    }
  });

  it("have a price for everything that fits on the tray", () => {
    for (const { price } of Object.values(GOODS)) for (const paid of [price, Math.floor((price * 0.8) / 10) * 10]) {
      let [left, pieces] = [paid, 0];
      for (const coin of [500, 100, 50, 10]) { pieces += Math.floor(left / coin); left %= coin; }
      expect(left).toBe(0);
      expect(pieces, `${paid} yen`).toBeLessThanOrEqual(10);
    }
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
