/**
 * Pixel art for the street, drawn on a 24 x 28 grid of squares.
 * Everything here is plain data and maths, so it runs on the server and ships no images.
 */
import { kanjiShops } from "@/lib/street/kanji-art";
import { katakanaShops } from "@/lib/street/katakana-art";
import { moreShops } from "@/lib/street/more-shop-art";
import { PixelGrid, type PixelLayer } from "@/lib/street/pixel-grid";
import { awning, TILE, TILE_DARK, WOOD, DARK_WOOD, CREAM, GOLD, DARK_GOLD, WISTERIA, ORANGE, CORAL, GLASS, STONE, INK, OUTLINE, WHITE, door, roof, SHOP_HEIGHT, SHOP_WIDTH, shopWindow, walls } from "@/lib/street/shop-parts";

export { PixelGrid, type PixelLayer, SHOP_HEIGHT, SHOP_WIDTH };

const builders = {
  ...katakanaShops,
  ...kanjiShops,
  ...moreShops,
  house() {
    const g = walls(CREAM, WOOD);
    roof(g, 3, 7, 2, 20, TILE, TILE_DARK);
    g.rect(16, 1, 3, 4, STONE);
    door(g);
    shopWindow(g);
    return g.rect(7, 22, 1, 2, DARK_WOOD).rect(3, 26, 3, 1, DARK_GOLD).rect(9, 26, 4, 1, DARK_GOLD);
  },
  persimmon() {
    const g = walls(WOOD, DARK_WOOD);
    roof(g, 6, 4, 2, 20, GOLD, DARK_GOLD);
    awning(g, ORANGE, "#FFF6E3");
    g.rect(4, 24, 16, 3, DARK_WOOD);
    for (let i = 5; i < 19; i += 3) g.rect(i, 22, 2, 2, ORANGE).rect(i, 22, 1, 1, DARK_GOLD);
    return g;
  },
  sushi() {
    const g = walls(WOOD, DARK_WOOD);
    roof(g, 4, 6, 2, 20, "#75645C", OUTLINE);
    for (let i = 12; i < 19; i += 2) g.rect(i, 18, 2, 3, (i / 2) % 2 ? TILE_DARK : TILE);
    g.rect(12, 21, 7, 6, DARK_WOOD).rect(13, 21, 5, 6, CREAM);
    shopWindow(g, 5, 6);
    return g.rect(1, 18, 2, 4, ORANGE).rect(1, 17, 2, 1, INK).rect(1, 22, 2, 1, INK);
  },
  clock() {
    const g = walls("#DDE6F0", STONE);
    g.rect(8, 0, 8, 10, TILE).rect(9, 1, 6, 7, WHITE).rect(12, 4, 2, 1, INK);
    roof(g, 8, 2, 2, 20, TILE, TILE_DARK);
    door(g);
    shopWindow(g);
    return g.rect(7, 22, 2, 2, CORAL);
  },
  butcher() {
    const g = walls(CREAM, WOOD);
    roof(g, 5, 5, 2, 20, WOOD, DARK_WOOD);
    awning(g, WISTERIA, WHITE);
    g.rect(4, 22, 10, 5, DARK_WOOD).rect(5, 23, 8, 2, GLASS).rect(6, 23, 2, 1, WISTERIA).rect(9, 23, 3, 1, WISTERIA);
    door(g, 15, 6);
    return g;
  },
  flower() {
    const g = walls("#FFF0E0", GOLD);
    roof(g, 5, 5, 2, 20, GOLD, DARK_GOLD);
    awning(g, GOLD, WHITE);
    door(g, 9);
    for (const x of [3, 6, 15, 18]) {
      g.rect(x, 24, 3, 3, DARK_WOOD).rect(x, 22, 1, 2, DARK_GOLD).rect(x + 2, 22, 1, 2, DARK_GOLD);
      g.rect(x, 21, 1, 1, WISTERIA).rect(x + 2, 21, 1, 1, x % 2 ? CORAL : WISTERIA).rect(x + 1, 23, 1, 1, ORANGE);
    }
    return g;
  },
  riceCake() {
    const g = walls("#F3DCC0", WOOD);
    roof(g, 4, 6, 2, 20, DARK_WOOD, INK);
    awning(g, WHITE, GOLD);
    g.rect(4, 24, 16, 3, WOOD);
    for (const i of [5, 9, 13, 17]) g.rect(i, 22, 2, 2, i % 8 === 5 ? WHITE : WISTERIA);
    return g;
  },
  bath() {
    const g = walls(CREAM, DARK_WOOD);
    g.rect(18, 0, 3, 9, STONE).rect(18, 2, 3, 1, ORANGE);
    roof(g, 5, 3, 1, 22, TILE, TILE_DARK, 2);
    roof(g, 8, 2, 2, 20, TILE, TILE_DARK);
    g.rect(7, 18, 10, 9, DARK_WOOD).rect(8, 18, 8, 4, TILE_DARK).rect(10, 21, 1, 1, CREAM).rect(13, 21, 1, 1, CREAM);
    return g.rect(8, 22, 8, 5, "#F5D9A6");
  },
  bird() {
    const g = walls("#E4EDF6", TILE);
    roof(g, 5, 5, 2, 20, CORAL, ORANGE);
    g.rect(5, 2, 3, 2, TILE).rect(8, 2, 1, 1, ORANGE).rect(4, 3, 1, 1, TILE_DARK).rect(5, 4, 3, 1, STONE);
    door(g);
    return g.rect(5, 20, 7, 6, CORAL).rect(6, 21, 5, 4, WHITE).rect(8, 20, 1, 5, CORAL).rect(9, 23, 2, 1, TILE);
  },
  book() {
    const g = walls("#E6DEF5", "#8B74C4");
    roof(g, 4, 6, 2, 20, "#8B74C4", "#654F9C");
    door(g);
    g.rect(4, 20, 9, 7, DARK_WOOD);
    for (const y of [21, 24]) {
      [ORANGE, TILE, GOLD, WISTERIA, CORAL, TILE, ORANGE].forEach((c, i) => g.rect(5 + i, y, 1, 2, c));
    }
    return g;
  },
} satisfies Record<string, () => PixelGrid>;

export type ShopArtId = keyof typeof builders;
/** A house further along a street. Someone from an earlier house runs it: see neighbours.ts. */
export type NewShopId = keyof typeof moreShops;
/** A house with a person of its own. */
export type HostShopId = Exclude<ShopArtId, NewShopId>;

/** Unfinished squares use CSS variables, so the same drawing works by day and at night. */
export const UNBUILT_FILL = "var(--street-unbuilt)";
export const UNBUILT_EDGE = "var(--street-unbuilt-edge)";

const shopCache = new Map<string, PixelLayer[]>();

/** Shop squares coloured from the ground up. `built` runs from 0 (outline) to 1 (finished). */
export function shopLayers(art: ShopArtId, built: number): PixelLayer[] {
  const colouredRows = Math.round(SHOP_HEIGHT * Math.min(1, Math.max(0, built)));
  const key = `${art}:${colouredRows}`;
  const cached = shopCache.get(key);
  if (cached) return cached;
  const grid = builders[art]();
  const layers = grid.layers((colour, x, y) =>
    y >= SHOP_HEIGHT - colouredRows ? colour : grid.touchesEmpty(x, y) ? UNBUILT_EDGE : UNBUILT_FILL,
  );
  shopCache.set(key, layers);
  return layers;
}

const TAMA = {
  walk: ["..w...w.....", "..wwwww.....", "..wkwkw....w", "..wwpww....w", "...wwwwwww.w", "...wwwwwwwww", "...wwwwwwww."],
  sit: [".w...w......", ".wwwww......", ".wkwkw......", ".wwpww......", "..wwww....w.", ".wwwwww...w.", ".wwwwwwwww..", ".w.ww.www..."],
  sleep: ["", "", "", ".w...w......", ".wwwww.www..", ".wkwkwwwwww.", ".wwpwwwwwwww", "..wwwwwwwwww"],
};
export type TamaPose = keyof typeof TAMA;

export const TAMA_WIDTH = 14;
export const TAMA_HEIGHT = 10;

const tamaCache = new Map<TamaPose, PixelLayer[]>();

export function tamaLayers(pose: TamaPose): PixelLayer[] {
  const cached = tamaCache.get(pose);
  if (cached) return cached;
  const fur: Record<string, string> = { w: WHITE, k: INK, p: WISTERIA };
  const grid = new PixelGrid(TAMA_WIDTH, TAMA_HEIGHT);
  TAMA[pose].forEach((row, y) => [...row].forEach((c, x) => fur[c] && grid.rect(x + 1, y + 1, 1, 1, fur[c])));
  const body = grid.cells.map((row) => row.map(Boolean));
  for (let y = 0; y < TAMA_HEIGHT; y++) {
    for (let x = 0; x < TAMA_WIDTH; x++) {
      if (body[y][x]) continue;
      if (body[y][x - 1] || body[y][x + 1] || body[y - 1]?.[x] || body[y + 1]?.[x]) grid.rect(x, y, 1, 1, OUTLINE);
    }
  }
  const layers = grid.layers();
  tamaCache.set(pose, layers);
  return layers;
}
