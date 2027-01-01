// Where there is water, read from the painted ground, so ducks and boats never sit on grass.
import type { TownWorld } from "./kit";

const CELL = 4;
export function waterMap(world: TownWorld) {
  const sheets = new Map<number, { wide: number; wet: Uint8Array }>();
  /** Read the first time it is asked about, so a region far away is not painted before anyone goes there. */
  function read(ground: TownWorld["grounds"][number]) {
    const img = ground.img;
    const c = document.createElement("canvas");
    c.width = Math.ceil(img.width / CELL);
    c.height = Math.ceil(img.height / CELL);
    const g = c.getContext("2d", { willReadFrequently: true })!;
    g.imageSmoothingEnabled = false;
    g.drawImage(img, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const wet = new Uint8Array(c.width * c.height);
    for (let i = 0; i < wet.length; i++) wet[i] = d[i * 4 + 2] > d[i * 4] * 1.5 && d[i * 4 + 2] > d[i * 4 + 1] + 20 ? 1 : 0;
    const sheet = { wide: c.width, wet };
    sheets.set(ground.x, sheet);
    return sheet;
  }
  const at = (x: number, y: number) => {
    const ground = world.grounds.find((s) => x >= s.x && x < s.x + s.wide);
    if (!ground) return false;
    const s = sheets.get(ground.x) ?? read(ground);
    return s.wet[Math.floor(y / CELL) * s.wide + Math.floor((x - ground.x) / CELL)] === 1;
  };
  /** The nearest spot with water all round it, or null. */
  const near = (x: number, y: number, far = 70) => {
    for (let d = 0; d <= far; d += 6) for (let a = 0; a < 16; a++) {
      const px = x + Math.cos(a / 16 * 6.283) * d, py = y + Math.sin(a / 16 * 6.283) * d;
      if (at(px, py) && at(px - 9, py) && at(px + 9, py) && at(px, py - 6) && at(px, py + 4)) return { x: px, y: py };
    }
    return null;
  };
  return { at, near };
}
export type Water = ReturnType<typeof waterMap>;
