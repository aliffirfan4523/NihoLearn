// The town's own life: people going about their day, animals, traffic, birds overhead and the sounds of each place.
import { createAnimals } from "./animals";
import { createFolk } from "./folk";
import { INK, type Item, type Now, type TownWorld, type View, type Walker } from "./kit";
import { createSound } from "./sound";
import { createTraffic } from "./traffic";
import { waterMap } from "./water";

export type { Walker } from "./kit";

export function createAlive(world: TownWorld) {
  const water = waterMap(world);
  const sound = createSound(water);
  const near = (x: number, y: number) => Math.hypot(x - world.me.x, y - world.me.y) < 170;
  const folk = createFolk(world);
  const animals = createAnimals(world, water, (kind, x, y) => { if (near(x, y)) sound.cry(kind); });
  const traffic = createTraffic(world, water, (kind, x, y) => { if (near(x, y)) sound.cry(kind); });
  let now: Now = { t: 0, dt: 0, still: false, time: 0 };
  let flock = { at: -1, next: 6, from: 0, y: 0 };

  return {
    /** Each frame while Tama is out of doors. `volume` is the Effects setting, 0 to 1. */
    update(t: number, dt: number, still: boolean, time: number, volume: number) {
      now = { t, dt, still, time };
      folk.update(now);
      animals.update(now);
      traffic.update(now);
      sound.update(dt, volume, world.me.x, world.me.y, time);
    },
    /** Indoors, or away from the town: the street sounds stop. */
    quiet: sound.quiet,
    drawPerson: (g: CanvasRenderingContext2D, p: Walker) => folk.draw(g, p, now),
    hold: folk.hold,
    /** Adds what stands among the houses, to be drawn in order with them. */
    items(g: CanvasRenderingContext2D, list: Item[], view: View) {
      traffic.items(g, list, view, now);
      animals.items(g, list, view, now);
    },
    /** Birds going over, above everything. Bats at night. */
    sky(g: CanvasRenderingContext2D, view: View) {
      const { t, still, time } = now;
      if (still) return;
      if (flock.at < 0) { if (t > flock.next) flock = { at: t, next: 0, from: Math.random() < 0.5 ? -1 : 1, y: 0.1 + Math.random() * 0.5 }; return; }
      const gone = (t - flock.at) * 55;
      if (gone > view.w + 90) { flock = { ...flock, at: -1, next: t + 12 + Math.random() * 20 }; return; }
      for (let i = 0; i < 5; i++) {
        const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
        const x = Math.round(view.x + (flock.from > 0 ? gone - 20 - row * 11 : view.w - gone + 20 + row * 11));
        const y = Math.round(view.y + view.h * flock.y + row * side * 6 - gone * 0.08);
        const up = Math.floor(t * (time === 2 ? 11 : 6) + i) % 2 ? -2 : 1;
        g.fillStyle = "rgba(58,42,120,.18)"; g.fillRect(x - 2, y + 46, 5, 1);
        g.fillStyle = time === 2 ? "#2A1C18" : INK;
        g.fillRect(x - 1, y, 3, 2); g.fillRect(x - 4, y + up, 3, 1); g.fillRect(x + 2, y + up, 3, 1);
      }
    },
    animals: animals.beasts,
    vehicles: traffic.going,
  };
}
export type Alive = ReturnType<typeof createAlive>;
