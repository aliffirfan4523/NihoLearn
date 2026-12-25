/** Pictures for Lake Country. No green: the bamboo here is the golden kind. */
import { COCOA, CORAL, CREAM, DARK_CORAL, DARK_GOLD, DARK_WISTERIA, DARK_WOOD, GOLD, INK, LIGHT_BLUE, RED, WHITE, WISTERIA, WOOD, make } from "../rooms/api";
import { box, oval } from "../rooms/places-kit";

/** A tall mountain with a cap of snow. */
export const mountain = (w: number, h: number) => make(w, h, (_, r) => {
  const mid = w / 2;
  for (let y = 0; y < h; y++) {
    const half = Math.round(w * 0.07 + (w * 0.43 * y * y) / (h * h) * 0.55 + (w * 0.43 * y * 0.45) / h);
    r(mid - half, y, half * 2, 1, "#7E6BB8");
    r(mid - half, y, 2, 1, "#5B4A91"); r(mid + half - 2, y, 2, 1, "#5B4A91");
    const snow = h * 0.34 + ((y * 7) % 5);
    if (y < snow) r(mid - half + 2, y, Math.max(0, half * 2 - 4), 1, WHITE);
  }
  for (let x = -5; x <= 5; x++) r(mid + x * (w * 0.022), h * 0.34, Math.max(2, w * 0.012), h * (x % 2 ? 0.14 : 0.08), WHITE);
});
export const swan = () => make(46, 36, (g, r) => {
  oval(g, 25, 27, 21, 8, INK); oval(g, 25, 26, 19, 7, WHITE); box(r, 6, 4, 6, 22, WHITE); box(r, 6, 1, 11, 9, WHITE); r(16, 5, 5, 3, CORAL); r(12, 4, 2, 2, INK);
  oval(g, 30, 23, 9, 4, "#E4ECFA"); r(22, 18, 18, 3, DARK_CORAL); r(23, 15, 1, 3, INK); r(38, 15, 1, 3, INK);
});
export const rowBoat = () => make(46, 36, (g, r) => { oval(g, 23, 27, 22, 8, INK); oval(g, 23, 25, 20, 6, WOOD); oval(g, 23, 24, 15, 3, DARK_WOOD); r(2, 20, 16, 2, COCOA); r(30, 20, 14, 2, COCOA); });
export const grapes = () => make(10, 14, (g, r) => { r(4, 0, 2, 3, DARK_WOOD); for (const [x, y] of [[3, 4], [7, 4], [5, 6], [2, 7], [8, 7], [4, 9], [6, 10], [5, 12]]) { oval(g, x, y, 2.4, 2.4, INK); oval(g, x, y, 1.7, 1.7, WISTERIA); r(x - 1, y - 1, 1, 1, WHITE); } });
/** A trellis post with golden leaves over it. */
export const vine = () => make(46, 56, (g, r) => {
  box(r, 21, 16, 4, 40, DARK_WOOD); r(2, 14, 42, 3, DARK_WOOD);
  for (const [x, y, rad] of [[10, 12, 9], [23, 9, 10], [36, 12, 9], [17, 15, 7], [30, 15, 7]]) { oval(g, x, y, rad, rad * 0.7, INK); oval(g, x, y, rad - 1, rad * 0.7 - 1, GOLD); r(x - 3, y - 3, 3, 2, "#FFE0A8"); }
});
export const gondola = () => make(30, 32, (_, r) => { r(14, 0, 2, 8, INK); box(r, 2, 7, 26, 23, CORAL); box(r, 5, 11, 9, 9, LIGHT_BLUE); box(r, 16, 11, 9, 9, LIGHT_BLUE); r(3, 23, 24, 3, CREAM); });
export const basket = () => make(20, 16, (_, r) => { box(r, 1, 6, 18, 10, GOLD); for (let x = 3; x < 17; x += 3) r(x, 7, 1, 8, DARK_GOLD); r(2, 10, 16, 1, DARK_GOLD); box(r, 0, 4, 20, 4, "#FFD98A"); r(4, 1, 12, 1, DARK_GOLD); r(3, 2, 1, 3, DARK_GOLD); r(16, 2, 1, 3, DARK_GOLD); });
/** An iron pot of noodles, or of tofu in clear water. */
export const potArt = (tofu = false) => make(30, 20, (g, r) => {
  oval(g, 15, 11, 15, 8, INK); oval(g, 15, 11, 13, 6.5, DARK_WISTERIA); oval(g, 15, 9, 11, 4, tofu ? "#E4ECFA" : "#C97F1E");
  if (tofu) for (const x of [8, 14, 19]) box(r, x, 6, 5, 5, WHITE);
  else { for (const x of [7, 12, 17]) r(x, 9, 6, 2, CREAM); box(r, 9, 5, 5, 4, CORAL); box(r, 17, 6, 4, 4, RED); }
  for (const x of [9, 15, 21]) r(x, 0, 1, 4, "rgba(255,255,255,.8)");
});
/** A clump of golden bamboo, tall enough to walk under. */
export const bambooArt = (tall = 92) => make(34, tall, (g, r) => {
  for (const [x, top, lean] of [[6, 8, 0], [15, 0, 1], [25, 14, 0]]) {
    box(r, x, top, 5, tall - top, "#F5C04A"); r(x + 1, top + 1, 1, tall - top - 2, "#FFE0A8"); r(x + 3, top + 1, 1, tall - top - 2, DARK_GOLD);
    for (let y = top + 12; y < tall - 4; y += 14) r(x, y, 5, 2, "#8F5A16");
    for (const [dx, dy] of [[-4, 6], [6, 12], [-3, 24]]) { oval(g, x + dx + lean, top + dy, 4.5, 1.8, DARK_GOLD); r(x + dx + lean - 2, top + dy - 1, 4, 1, GOLD); }
  }
});
/** The sign-board stall of a landing: a small roofed hut. */
export const boatHut = (roof: string) => make(72, 56, (_, r) => {
  for (let i = 0; i < 12; i++) { r(10 - i + 2, 2 + i, 52 + (i - 2) * 2, 1, i % 3 ? roof : INK); }
  r(10, 1, 52, 2, INK); box(r, 8, 14, 56, 42, CREAM); box(r, 28, 28, 16, 28, DARK_WOOD); box(r, 12, 24, 12, 14, LIGHT_BLUE); box(r, 48, 24, 12, 14, LIGHT_BLUE); r(8, 16, 56, 4, roof);
});
/** A pylon and cable car station for the ropeway. */
export const ropeStation = () => make(84, 78, (_, r) => {
  box(r, 4, 26, 62, 52, "#E4D5CA"); box(r, 0, 16, 70, 12, DARK_WISTERIA); box(r, 26, 48, 18, 30, DARK_WOOD); box(r, 9, 36, 12, 12, LIGHT_BLUE); box(r, 49, 36, 12, 12, LIGHT_BLUE);
  box(r, 74, 0, 5, 78, "#9A93B0"); for (let x = 30; x < 84; x += 1) r(x, Math.round(20 - (x - 30) * 0.34), 1, 1, INK); box(r, 52, 14, 16, 13, CORAL); r(55, 17, 10, 5, LIGHT_BLUE);
});
