import { skyline } from "@/lib/street/roofs";
import { describe, expect, it } from "vitest";
import { cameraX, groundAt, moveCat, placeCat, within, type Cat, type Ground, type Keys } from "./walk";
import { MAPS, STREET } from "./street-map";
import { STREET_IDS } from "./shops";

const flat: Ground = { width: 200, steps: [{ from: 0, y: 50 }, { from: 100, y: 46 }, { from: 150, y: 30 }], ledges: [{ x: 40, width: 10, y: 38 }] };

function run(ground: Ground, cat: Cat, keys: Keys, seconds: number) {
  let now = cat;
  for (let t = 0; t < seconds; t += 1 / 60) now = moveCat(ground, now, keys, 1 / 60);
  return now;
}

describe("what is within reach", () => {
  const door = { id: "door", x: 50, reach: 13 };
  const tile = { id: "tile", x: 55, reach: 8, stand: 38 };
  it("counts what is on a roof only from that roof, and then before the door below", () => {
    expect(within([door, tile], 54, 50)?.id).toBe("door");
    expect(within([door, tile], 51, 38)?.id).toBe("tile");
    expect(within([tile, door], 51, 38)?.id).toBe("tile");
    expect(within([tile], 55)).toBeNull();
  });
});

describe("moving the cat", () => {
  it("walks up a small step and stops at a wall", () => {
    const cat = run(flat, placeCat(flat, 80), { way: 1, jump: false }, 5);
    expect(cat.y).toBe(46);
    expect(cat.x).toBeGreaterThan(140);
    expect(cat.x).toBeLessThan(150);
    expect(cat.moving).toBe(false);
  });

  it("walks back down and never leaves the map", () => {
    const cat = run(flat, placeCat(flat, 120), { way: -1, jump: false }, 10);
    expect(cat).toMatchObject({ x: 5, y: 50, standing: true, facing: -1 });
  });

  it("jumps through a ledge, stands on it and drops off its end", () => {
    const up = run(flat, moveCat(flat, placeCat(flat, 45), { way: 0, jump: true }, 1 / 60), { way: 0, jump: false }, 2);
    expect(up).toMatchObject({ y: 38, standing: true });
    expect(run(flat, up, { way: 1, jump: false }, 0.7)).toMatchObject({ y: 50, standing: true });
  });

  it("drops down through a ledge, and not through the ground", () => {
    const onLedge: Cat = { ...placeCat(flat, 45), y: 38 };
    const down = run(flat, moveCat(flat, onLedge, { way: 0, jump: false, drop: true }, 1 / 120), { way: 0, jump: false }, 1);
    expect(down).toMatchObject({ y: 50, standing: true });
    expect(moveCat(flat, down, { way: 0, jump: false, drop: true }, 1 / 60)).toMatchObject({ y: 50, standing: true });
  });

  it("moves the same distance however often the screen is drawn", () => {
    const smooth = run(flat, placeCat(flat, 20), { way: 1, jump: false }, 0.5);
    const slow = Array.from({ length: 5 }).reduce<Cat>((cat) => moveCat(flat, cat, { way: 1, jump: false }, 0.1), placeCat(flat, 20));
    expect(Math.abs(smooth.x - slow.x)).toBeLessThan(1);
  });
});

describe("the street", () => {
  it("can be walked from one end to the other without jumping", () => {
    for (const id of STREET_IDS) {
      const { ground } = MAPS[id];
      expect(run(ground, placeCat(ground, 6), { way: 1, jump: false }, ground.width / 40).x, id).toBe(ground.width - 5);
      expect(run(ground, placeCat(ground, ground.width - 6), { way: -1, jump: false }, ground.width / 40).x, id).toBe(5);
    }
  });

  it("puts every house on level ground", () => {
    for (const { houses, ground, stationX } of Object.values(MAPS)) {
      for (const { x } of houses) expect(groundAt(ground, x - 12)).toBe(groundAt(ground, x + 12));
      expect(groundAt(ground, stationX - 21)).toBe(groundAt(ground, stationX + 21));
    }
  });

  it("lets the cat reach the roofs from the crates", () => {
    const crate = STREET.ledges.find((l) => l.kind === "crate")!;
    const roof = STREET.ledges.find((l) => l.kind === "roof" && l.x > crate.x)!;
    let cat = run(STREET, placeCat(STREET, crate.x + crate.width / 2), { way: 0, jump: true }, 0.02);
    cat = run(STREET, cat, { way: 0, jump: false }, 1.5);
    expect(cat.y).toBe(crate.y);
    cat = run(STREET, cat, { way: 1, jump: true }, 0.02);
    cat = run(STREET, cat, { way: 1, jump: false }, 0.6);
    expect(cat.y).toBe(roof.y);
  });
});

it("keeps the camera inside the map and centres a small room", () => {
  expect(cameraX(500, 200, 20)).toBe(0);
  expect(cameraX(500, 200, 490)).toBe(300);
  expect(cameraX(100, 200, 20)).toBe(-50);
  expect(cameraX(500, 200, 20, 30)).toBe(-30);
});

it("finds the nearest thing within reach", () => {
  const spots = [{ id: "a", x: 10, reach: 8 }, { id: "b", x: 20, reach: 8 }];
  expect(within(spots, 14)?.id).toBe("a");
  expect(within(spots, 16)?.id).toBe("b");
  expect(within(spots, 40)).toBeNull();
});

it("never leaves a gap between the cat and the house it stands on", () => {
  for (const { houses, ground } of Object.values(MAPS)) {
    for (const house of houses) {
      const roof = ground.ledges.find((l) => l.kind === "roof" && Math.abs(l.x + l.width / 2 - house.x) < 1)!;
      const row = roof.y - (house.y - 27);
      const top = skyline(house.id);
      // The cat is about six squares wide at its feet.
      for (let x = roof.x - (house.x - 12); x <= roof.x + roof.width - (house.x - 12); x++) {
        expect(Math.min(...top.slice(x - 3, x + 4)), `${house.id} at ${x}`).toBeLessThanOrEqual(row);
      }
    }
  }
});
