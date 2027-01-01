/** Small things between the houses of the first town, so that each of its streets looks like itself:
 * flower pots on Hiragana Street, lit standing signs in Katakana City, stone lanterns and golden bamboo in
 * the Old Town, crates of goods in Shop Town. The houses and ground are drawn in main.ts. */
import type { World } from "./api";
import { BLUE, CORAL, CREAM, DARK_CORAL, DARK_WOOD, GOLD, INK, LILAC, PINK, WHITE, WISTERIA, WOOD, art, make } from "../rooms/api";
import { box, oval } from "../rooms/places-kit";
import { STREETS } from "@/lib/street/shops";
import { stoneLantern } from "@/lib/street/town-art";
import { bambooArt, lanternRope } from "./lake1-art";

const flowers = (petal: string) => make(16, 20, (g, r) => {
  box(r, 3, 12, 10, 8, "#C87848"); r(4, 14, 8, 1, CREAM);
  for (const [x, y] of [[4, 8], [11, 7], [8, 3], [7, 10]]) { oval(g, x, y, 3.6, 3.6, INK); oval(g, x, y, 2.6, 2.6, petal); r(x, y, 1, 1, WHITE); }
});
const standSign = (back: string) => make(14, 30, (g, r) => {
  r(6, 22, 2, 8, INK); r(3, 28, 8, 2, INK); box(r, 1, 0, 12, 23, back);
  for (const y of [4, 10, 16]) { r(4, y, 6, 3, WHITE); r(5, y + 1, 2, 1, back); }
});
const crates = (goods: string) => make(20, 20, (g, r) => {
  box(r, 1, 9, 18, 11, WOOD); r(2, 14, 16, 1, DARK_WOOD);
  for (const x of [5, 10, 15]) { oval(g, x, 8, 3.6, 3.4, INK); oval(g, x, 8, 2.6, 2.4, goods); }
});

export function firstTown(w: World) {
  const put = (img: HTMLCanvasElement, x: number, base: number) => w.add(img, x, base, [10, 5]);
  const pots = [PINK, GOLD, CORAL, LILAC].map(flowers), signs = [DARK_CORAL, BLUE, WISTERIA].map(standSign), goods = [GOLD, CORAL, PINK, WISTERIA].map(crates);
  const lantern = art(stoneLantern()), bamboo = bambooArt(54);
  /** The gaps between neighbours in a row that starts at `first` and steps by `step`. */
  const gaps = (count: number, first: number, step: number) => Array.from({ length: Math.max(0, count - 1) }, (_, i) => first + step / 2 + i * step);
  const hira = STREETS.street.length, kata = STREETS.katakana.length, kanji = STREETS.kanji.length;
  gaps(Math.min(hira, 8), 70, 92).forEach((x, i) => put(pots[i % 4], x, 606));
  gaps(hira - 8, 116, 92).forEach((x, i) => put(pots[(i + 2) % 4], x, 786));
  gaps(Math.min(kata, 8), 1256, 92).forEach((x, i) => { put(signs[i % 3], x, 606); w.light(x, 592, 22); });
  gaps(kata - 8, 1302, 92).forEach((x, i) => { put(signs[(i + 1) % 3], x, 786); w.light(x, 772, 22); });
  for (const [count, first, base] of [[Math.min(kanji, 9), 56, 168], [kanji - 9, 105, 348]] as const)
    gaps(count, first, 98).forEach((x, i) => { if (i % 2) put(bamboo, x, base); else { put(lantern, x, base); w.light(x, base - 9, 26); } });
  for (let i = 0; i < 9; i++) put(goods[i % 4], 144 + i * 128, 968);
  // Paper lanterns strung over the shop street.
  const rope = lanternRope(70);
  for (const x of [272, 656, 1040]) { w.add(rope, x, 1010); w.light(x, 990, 34); }
}
