/** Cats, used out on the cat street and inside the cat cafe. */
import { COCOA, CORAL, CREAM, DEEP_PINK, GOLD, INK, PINK, RED, STONE, WHITE, make } from "../rooms/api";

export interface Coat { body: string; ear: string; patch?: string }
export const CATS: Record<"white" | "black" | "brown" | "grey" | "calico", Coat> = {
  white: { body: WHITE, ear: PINK },
  black: { body: "#4A3A46", ear: COCOA },
  brown: { body: "#D89A5A", ear: "#A9702C", patch: CREAM },
  grey: { body: STONE, ear: "#857A80", patch: WHITE },
  calico: { body: WHITE, ear: CORAL, patch: COCOA },
};

/** A small cat, sitting up or curled asleep. */
export function catArt(c: Coat, asleep = false) {
  return asleep
    ? make(18, 11, (_, r) => {
      r(2, 3, 14, 8, INK); r(1, 5, 16, 5, INK); r(3, 4, 12, 6, c.body); r(2, 6, 14, 3, c.body);
      r(2, 1, 3, 3, INK); r(7, 1, 3, 3, INK); r(3, 2, 1, 2, c.ear); r(8, 2, 1, 2, c.ear);
      r(2, 3, 8, 6, c.body); r(3, 6, 2, 1, INK); r(7, 6, 2, 1, INK); r(5, 7, 1, 1, DEEP_PINK);
      r(9, 9, 7, 1, c.patch ?? c.ear); if (c.patch) r(10, 4, 4, 3, c.patch);
    })
    : make(16, 17, (_, r) => {
      r(2, 0, 4, 4, INK); r(9, 0, 4, 4, INK); r(1, 2, 13, 9, INK); r(3, 9, 9, 8, INK); r(11, 10, 5, 3, INK); r(13, 6, 3, 6, INK);
      r(2, 3, 11, 7, c.body); r(3, 1, 2, 3, c.ear); r(10, 1, 2, 3, c.ear); r(4, 10, 7, 6, c.body); r(12, 11, 3, 1, c.body); r(14, 7, 1, 5, c.body);
      if (c.patch) { r(2, 3, 4, 3, c.patch); r(8, 12, 3, 4, c.patch); }
      r(4, 5, 1, 2, c.body === CATS.black.body ? GOLD : INK); r(10, 5, 1, 2, c.body === CATS.black.body ? GOLD : INK);
      r(7, 7, 1, 1, DEEP_PINK); r(4, 10, 7, 1, RED); r(7, 11, 1, 1, GOLD); r(7, 13, 1, 3, INK);
    });
}
