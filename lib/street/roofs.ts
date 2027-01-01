import { shopLayers, SHOP_HEIGHT, SHOP_WIDTH, type ShopArtId } from "@/lib/street/pixels";

/** Where the cat stands on each house, read from its drawing so that it never floats over it. */

/** Every roof is at least this many squares below the top of its drawing. */
const HIGHEST = 5;
/** The tower is thin, so only its lookout deck holds a cat. */
const TOWER = { from: 8, width: 8, row: 9 };

/** The top drawn square of each column. */
export function skyline(id: ShopArtId): number[] {
  const top = Array<number>(SHOP_WIDTH).fill(SHOP_HEIGHT);
  for (const { d } of shopLayers(id, 1)) {
    for (const [, x, y, width] of d.matchAll(/M(\d+) (\d+)h(\d+)/g)) {
      for (let column = Number(x); column < Number(x) + Number(width); column++) top[column] = Math.min(top[column], Number(y));
    }
  }
  return top;
}

/** The roof of one house, in squares of its drawing. */
export function roofOf(id: ShopArtId): { from: number; width: number; row: number } {
  if (id === "tower") return TOWER;
  const top = skyline(id);
  // Wherever the cat stands, some part of the house reaches its feet. Signs and chimneys in the middle do not count.
  const under = Array.from({ length: 19 }, (_, x) => Math.min(...top.slice(x, x + 7)));
  return { from: 3, width: 18, row: Math.max(HIGHEST, ...under) };
}
