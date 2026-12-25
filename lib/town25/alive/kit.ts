// What the parts of the living town share: how they see the game, and small drawing helpers.
export interface Walker { name: string; look: string; x: number; y: number; walk?: [number, number]; way: 1 | -1; img: HTMLCanvasElement; /** True for someone who must not leave their spot. */ stay?: boolean }
export interface Item { base: number; draw: () => void }
export interface View { x: number; y: number; w: number; h: number }
export interface TownWorld {
  people: Walker[];
  doors: { x: number; y: number }[];
  /** Spots people must not stand on: hidden letters, ways out, bus stops. */
  keep: { x: number; y: number }[];
  /** The painted ground by region. A far region is painted only when its `img` is first read. */
  grounds: { x: number; wide: number; img: HTMLCanvasElement }[];
  /** Walls, water and the edges of the world. People are not counted. */
  walled(x: number, y: number): boolean;
  zoneAt(x: number, y: number): number;
  me: { x: number; y: number };
}
/** What changes from frame to frame. */
export interface Now {
  t: number;
  dt: number;
  /** The Movement setting is off, or the device asks for less of it. */
  still: boolean;
  /** 0 day, 1 evening, 2 night. */
  time: number;
}

export const INK = "#2A1C18";
/** A small picture made of rows of letters, one letter a pixel. A dot is empty. */
export function pix(rows: string[], colours: Record<string, string>) {
  const c = document.createElement("canvas");
  c.width = rows[0].length;
  c.height = rows.length;
  const g = c.getContext("2d")!;
  rows.forEach((row, y) => [...row].forEach((k, x) => {
    if (colours[k]) { g.fillStyle = colours[k]; g.fillRect(x, y, 1, 1); }
  }));
  return c;
}
/** Draws a picture with its foot at (x, y), turned round when it faces left. */
export function stand(g: CanvasRenderingContext2D, img: HTMLCanvasElement, x: number, y: number, left = false) {
  g.save();
  g.translate(Math.round(x), Math.round(y));
  if (left) g.scale(-1, 1);
  g.drawImage(img, -Math.floor(img.width / 2), -img.height);
  g.restore();
}
export const shade = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number) => {
  g.fillStyle = "rgba(58,42,120,.3)";
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
};
/** The same numbers every time for the same seed. */
export const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const seen = (v: View, x: number, y: number, margin = 24) => x > v.x - margin && x < v.x + v.w + margin && y > v.y - margin && y < v.y + v.h + margin;
