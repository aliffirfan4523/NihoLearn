/** Pictures shared by the two areas of this column and their rooms: gates, deer, cats, fish. No green. */
import { BLUE, COCOA, CORAL, CREAM, DARK_CORAL, DARK_GOLD, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, PINK, RED, STONE, WHITE, WOOD, make } from "../rooms/api";
import { box, oval } from "../rooms/places-kit";

const DEER = "#C98F5E", DEER_SHADE = "#A06A43";

/** A deer from the side. `bow` lowers its head; `antlers` for a stag. `way` -1 looks left. */
export const deerArt = (way: 1 | -1 = 1, antlers = false, bow = false) => make(28, 28, (g, r) => {
  if (way < 0) { g.translate(28, 0); g.scale(-1, 1); }
  for (const x of [5, 9, 15, 18]) { r(x, 19, 3, 9, INK); r(x + 1, 19, 1, 8, DEER_SHADE); }
  oval(g, 12, 17, 10, 6.5, INK); oval(g, 12, 17, 9, 5.5, DEER);
  for (const [x, y] of [[8, 14], [12, 13], [15, 15], [10, 17]]) r(x, y, 1, 1, CREAM);
  r(2, 14, 3, 4, INK); r(3, 15, 1, 2, WHITE);
  const hy = bow ? 17 : 8;
  if (!bow) { r(17, 10, 6, 8, INK); r(18, 11, 4, 7, DEER); }
  oval(g, 21, hy, 5.5, 4.5, INK); oval(g, 21, hy, 4.5, 3.5, DEER);
  r(23, hy, 4, 4, INK); r(23, hy + 1, 3, 2, CREAM); r(26, hy + 1, 1, 1, COCOA);
  r(16, hy - 4, 3, 3, INK); r(17, hy - 3, 1, 1, PINK);
  r(21, hy - 1, 1, 2, INK);
  if (antlers) for (const [x, y, w, h] of [[19, hy - 8, 1, 5], [17, hy - 7, 2, 1], [23, hy - 7, 1, 4], [24, hy - 8, 2, 1]] as const) r(x, y, w, h, DARK_WOOD);
});

export type CatCoat = "mike" | "kuro" | "shiro" | "tora" | "hai";
const COATS: Record<CatCoat, [string, string]> = { mike: [WHITE, CORAL], kuro: ["#4A3F52", "#2F2638"], shiro: [WHITE, "#F0E6DE"], tora: ["#F5B85A", DARK_GOLD], hai: [STONE, "#857A80"] };
/** A cat sitting, or curled asleep. */
export const catArt = (coat: CatCoat, asleep = false) => make(18, 16, (g, r) => {
  const [c, d] = COATS[coat];
  if (asleep) {
    oval(g, 9, 11, 8.5, 5, INK); oval(g, 9, 11, 7.5, 4, c); r(10, 8, 5, 3, d); oval(g, 5, 10, 4.5, 3.8, INK); oval(g, 5, 10, 3.5, 2.8, c);
    r(2, 5, 2, 3, INK); r(6, 5, 2, 3, INK); r(3, 10, 2, 1, INK); r(6, 10, 2, 1, INK); r(9, 14, 8, 1, d);
    return;
  }
  r(13, 8, 4, 2, INK); r(15, 5, 2, 4, INK); r(15, 6, 1, 4, d);
  oval(g, 9, 11, 5.5, 5, INK); oval(g, 9, 11, 4.5, 4, c); r(10, 9, 3, 3, d);
  r(4, 1, 3, 4, INK); r(11, 1, 3, 4, INK); oval(g, 9, 6, 5.5, 4.5, INK); oval(g, 9, 6, 4.5, 3.5, c); r(5, 2, 1, 2, d); r(12, 2, 1, 2, d); r(10, 3, 3, 3, d);
  r(7, 6, 1, 2, coat === "kuro" ? GOLD : INK); r(11, 6, 1, 2, coat === "kuro" ? GOLD : INK); r(8, 8, 2, 1, DEEP_PINK);
  r(6, 14, 2, 2, INK); r(10, 14, 2, 2, INK); r(6, 10, 6, 1, RED);
});

/** A fish lying on its side. */
export const fishArt = (colour: string, w = 18) => make(w, 10, (g, r) => {
  oval(g, w / 2 - 1, 5, w / 2 - 2, 4.5, INK); oval(g, w / 2 - 1, 5, w / 2 - 3, 3.5, colour);
  r(w - 5, 1, 4, 8, INK); r(w - 4, 2, 2, 6, colour); r(3, 3, 1, 2, INK); r(5, 7, w / 2 - 2, 1, WHITE);
});

/** A red gate wide enough to walk through: 46 across, the way between the posts is 24. */
export const gateArt = () => make(46, 38, (_, r) => {
  r(0, 0, 46, 3, INK); r(1, 2, 44, 4, RED); r(1, 2, 44, 1, "#F06A7B"); r(3, 6, 40, 1, INK);
  r(3, 9, 40, 3, RED); r(3, 12, 40, 1, INK);
  for (const x of [5, 35]) { r(x, 6, 6, 32, INK); r(x + 1, 6, 4, 31, RED); r(x + 1, 6, 1, 31, "#F06A7B"); r(x, 33, 6, 5, INK); }
  r(20, 6, 6, 5, COCOA); r(21, 7, 4, 3, GOLD);
});

/** A small stone fox, one on each side of a shrine. */
export const foxArt = (way: 1 | -1) => make(16, 28, (g, r) => {
  if (way < 0) { g.translate(16, 0); g.scale(-1, 1); }
  box(r, 1, 18, 14, 10, "#A39699");
  oval(g, 7, 15, 5, 5, INK); oval(g, 7, 15, 4, 4, CREAM); r(1, 6, 3, 10, INK); r(2, 7, 1, 8, CREAM);
  r(7, 2, 3, 4, INK); r(11, 2, 3, 4, INK); oval(g, 10, 8, 4.5, 4, INK); oval(g, 10, 8, 3.5, 3, CREAM); r(12, 9, 4, 2, INK); r(11, 7, 1, 1, INK);
  r(6, 11, 7, 3, RED);
});

export const glassArt = (colour: string, kind: "cup" | "bell" | "fish") => make(16, 18, (g, r) => {
  if (kind === "cup") { box(r, 3, 4, 10, 13, colour); r(5, 6, 1, 8, WHITE); r(3, 4, 10, 2, INK); r(4, 5, 8, 1, CREAM); }
  else if (kind === "bell") { r(8, 0, 1, 3, INK); oval(g, 8, 7, 6, 5.5, INK); oval(g, 8, 7, 5, 4.5, colour); r(5, 5, 2, 2, WHITE); r(8, 12, 1, 2, INK); box(r, 6, 13, 5, 5, CREAM); }
  else { oval(g, 7, 9, 6.5, 5, INK); oval(g, 7, 9, 5.5, 4, colour); r(12, 5, 4, 8, INK); r(12, 6, 3, 6, colour); r(3, 7, 2, 2, WHITE); r(4, 8, 1, 1, INK); }
});

/** A wind chime with its paper strip. */
export const chimeArt = (colour: string) => glassArt(colour, "bell");

export const SEA_BLUE = BLUE, SEA_LIGHT = LIGHT_BLUE, ROPE = "#E8C9A0", WOOD_LIGHT = WOOD, CORAL_DARK = DARK_CORAL;
