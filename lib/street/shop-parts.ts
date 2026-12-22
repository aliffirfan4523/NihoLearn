import { PixelGrid } from "@/lib/street/pixel-grid";

/** What the shops on every street are built from, and their colours. */

export const SHOP_WIDTH = 24;
export const SHOP_HEIGHT = 28;

export const TILE = "#9B5A3C";
export const TILE_DARK = "#5A2F20";
export const WOOD = "#C08A5A";
export const DARK_WOOD = "#7A4B3A";
export const CREAM = "#FFF3DC";
export const GOLD = "#F5B85A";
export const DARK_GOLD = "#A9702C";
export const WISTERIA = "#AE98DC";
export const ORANGE = "#EF8B4E";
export const CORAL = "#FF9A7B";
export const GLASS = "#E6DDF8";
export const STONE = "#B8ADB0";
export const INK = "#2A1C18";
export const OUTLINE = "#43332D";
export const WHITE = "#FFFFFF";

export function walls(wall: string, posts: string) {
  return new PixelGrid(SHOP_WIDTH, SHOP_HEIGHT).rect(3, 10, 18, 17, wall).rect(3, 10, 1, 17, posts).rect(20, 10, 1, 17, posts);
}

export function roof(g: PixelGrid, y: number, h: number, x: number, w: number, tile: string, shade: string, slope = 1) {
  for (let j = 0; j < h; j++) {
    const inset = (h - 1 - j) * slope;
    g.rect(x + inset, y + j, w - 2 * inset, 1, tile);
    if (j % 2 === 0) continue;
    for (let i = x + inset; i < x + w - inset; i++) {
      if ((i + Math.floor(j / 2) * 2) % 4 === 0) g.rect(i, y + j, 1, 1, shade);
    }
  }
  g.rect(x - 1, y + h, w + 2, 1, shade);
}

export function awning(g: PixelGrid, a: string, b: string) {
  for (let i = 2; i < 22; i++) g.rect(i, 18, 1, 2, Math.floor((i - 2) / 2) % 2 === 0 ? a : b);
  for (let i = 2; i < 22; i += 4) g.rect(i, 20, 2, 1, a);
}

export function door(g: PixelGrid, x = 14, h = 7) {
  g.rect(x, 27 - h, 5, h, DARK_WOOD).rect(x + 1, 28 - h, 3, 3, GLASS).rect(x + 4, 23, 1, 1, CORAL);
}

export function shopWindow(g: PixelGrid, x = 5, w = 7) {
  g.rect(x, 21, w, 4, DARK_WOOD).rect(x + 1, 22, w - 2, 2, GLASS);
}
