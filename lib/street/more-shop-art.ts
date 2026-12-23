import type { PixelGrid } from "@/lib/street/pixel-grid";
import { awning, CORAL, CREAM, DARK_GOLD, DARK_WOOD, door, GLASS, GOLD, INK, ORANGE, roof, shopWindow, TILE, TILE_DARK, walls, WHITE, WISTERIA, WOOD } from "@/lib/street/shop-parts";

/**
 * The houses further along the three streets, for voiced kana and more kanji. Each has a small
 * sign of what it sells on the roof, so that no two look alike. No green.
 */

const COLOURS: Record<string, string> = {
  k: INK, w: WHITE, c: CORAL, g: GOLD, d: DARK_GOLD, o: ORANGE, p: WISTERIA, b: "#4F7BD9", l: "#9DB9F2",
  r: "#D63A4F", n: DARK_WOOD, t: WOOD, s: "#B8ADB0", f: "#FFC2CF", y: CREAM,
};
const emblem = (g: PixelGrid, rows: string[]) => g.art(Math.floor((24 - rows[0].length) / 2), 1, rows, COLOURS);

/** A tiled roof, an awning, a door and a window: a shop on the first street. */
const corner = (rows: string[], wall: string, trim: string, tile: string, shade: string, stripe: string) => () => {
  const g = walls(wall, trim);
  roof(g, 8, 3, 2, 20, tile, shade);
  awning(g, stripe, WHITE);
  door(g);
  shopWindow(g);
  return emblem(g, rows);
};
/** A flat front with a ledge and a glass door: a shop on the katakana street. */
const modern = (rows: string[], wall: string, trim: string, shade: string) => () => {
  const g = walls(wall, trim).rect(2, 8, 20, 2, trim).rect(2, 10, 20, 1, shade);
  for (let i = 2; i < 22; i++) g.rect(i, 18, 1, 2 + (Math.floor(i / 2) % 2), Math.floor(i / 2) % 2 ? shade : WHITE);
  g.rect(14, 20, 6, 7, trim).rect(15, 21, 4, 6, GLASS).rect(15, 21, 1, 5, WHITE);
  g.rect(5, 21, 8, 5, trim).rect(6, 22, 6, 3, GLASS).rect(6, 22, 1, 2, WHITE);
  return emblem(g, rows);
};
const WOOD_ROOF = "#C08A5A";
/** Plaster between dark posts under a roof with turned-up corners: a house in the kanji town. */
const old = (rows: string[], wall: string, cloth: string, tile = "#5C5670", shade = "#3F3A52") => () => {
  const g = walls(wall, DARK_WOOD).rect(3, 18, 18, 1, DARK_WOOD).rect(2, 26, 20, 1, "#857A80");
  for (let j = 0; j < 3; j++) {
    const inset = (2 - j) * 2;
    g.rect(1 + inset, 8 + j, 22 - inset * 2, 1, tile);
    for (let i = 2 + inset; i < 23 - inset; i += 3) g.rect(i, 8 + j, 1, 1, shade);
  }
  g.rect(0, 9, 2, 1, tile).rect(22, 9, 2, 1, tile).rect(1, 11, 22, 1, shade);
  g.rect(13, 19, 6, 7, DARK_WOOD).rect(14, 20, 4, 6, "#FFE9C4").rect(15, 19, 2, 7, DARK_WOOD);
  for (let i = 0; i < 9; i++) if (i % 4 !== 3) g.rect(4 + i, 19, 1, 3, cloth);
  g.rect(4, 23, 9, 3, DARK_WOOD);
  return emblem(g, rows);
};

export const moreShops = {
  locksmith: corner([".ggg........", "g...g.......", "g...gggggggg", "g...g....g.g", ".ggg.....g.g"], CREAM, WOOD, TILE, TILE_DARK, GOLD),
  toys: corner(["..sssss.....", ".sssssss....", "sskssssss...", "s.ssssssss..", "s.ss...ss..."], "#FFF0E0", GOLD, "#75645C", "#43332D", CORAL),
  windows: corner(["nnnnnnnnn", "nllnwlnln", "nllnllnln", "nnnnnnnnn", "nllnllnwn", "nnnnnnnnn"], "#E4EDF6", TILE, TILE, TILE_DARK, "#4F7BD9"),
  bags: corner(["...nnnn...", "..n....n..", ".tttttttt.", "ttttggtttt", "tttttttttt", ".tttttttt."], "#F3DCC0", WOOD, DARK_WOOD, INK, WOOD),
  pudding: corner(["....r....", "..nnnnn..", ".nnnnnnn.", ".ggggggg.", "ggggggggg", "wwwwwwwww"], "#FFF3DC", DARK_GOLD, GOLD, DARK_GOLD, ORANGE),

  guitar: modern([".......nn", "......n..", "..cc.n...", ".cccn....", "ccnccc...", "cccccc...", ".cccc...."], "#FFF3DC", "#D9553A", "#FF7F5C"),
  radio: modern([".k......", "..k.....", "cccccccc", "ckkccwwc", "ckkccwwc", "cccccccc"], "#E4EDFC", "#4F7BD9", "#9DB9F2"),
  doors: modern(["nnnnnn", "nttttn", "nttttn", "nttgtn", "nttttn", "nttttn", "nnnnnn"], "#F3EAFF", "#7657B8", "#A98BEB"),
  bananas: modern(["........n", ".......g.", "g.....gg.", "gg...ggg.", ".ggggggg.", "..ggggg.."], "#FFF7D6", "#C97F1E", "#FFB938"),
  bakery2: modern(["..ddddd..", ".dgggggd.", "dggdggdgd", "dgggggggd", "ddddddddd"], "#FFE9D2", "#7A4B3A", "#C08A5A"),

  sevens: old(["wwwwwwww", "......ww", ".....ww.", "....ww..", "...ww...", "...ww..."], "#FFE9C4", "#D63A4F"),
  tens: old(["...ww...", "...ww...", "wwwwwwww", "wwwwwwww", "...ww...", "...ww..."], "#E7C9A0", "#7657B8", WOOD_ROOF, DARK_WOOD),
  family: old([".cc..pp.", ".cc..pp.", "cccppppp", "cccppppp", ".c....p."], "#FFE9C4", "#FF7F5C"),
  hours: old(["..yyyy..", ".yykyyy.", ".yykyyy.", ".yykkky.", ".yyyyyy.", "..yyyy.."], "#FFF3DC", "#4F7BD9"),
  sizes: old(["......gg", "......gg", "...gg.gg", "...gg.gg", "gg.gg.gg", "gg.gg.gg"], "#E7C9A0", "#D63A4F", "#857A80", "#5C5670"),
  middle: old(["...gg...", "...gg...", "gggggggg", "g..gg..g", "gggggggg", "...gg..."], "#FFE9C4", "#C97F1E"),
  sides: old(["..w......", ".ww......", "wwwwwwwww", ".ww......", "..w..n...", ".....n..."], "#FFF0E0", "#F291A8", WOOD_ROOF, DARK_WOOD),
  words: old(["nnnn.nnnn", "nwwwnwwwn", "nwkwnwkwn", "nwwwnwwwn", "nwkwnwkwn", "nnnnnnnnn"], "#E7C9A0", "#4F7BD9"),
} satisfies Record<string, () => PixelGrid>;
