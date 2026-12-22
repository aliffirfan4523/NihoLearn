import type { ShopArtId } from "@/lib/street/pixels";
import { HIRAGANA_SHOPS } from "@/lib/street/shops";
import type { Ground, Ledge } from "@/lib/street/walk";

/** Where everything stands on the walking street, in scene units. */

export const VIEW = 92;
/** How far down the earth is drawn, for tall screens that show more of it. */
export const DEPTH = 150;
export const BASE = 72;
export const BLOCK = 4;
/** Both ends leave room for the thumbs on a phone. */
const FIRST = 110;
const APART = 46;

/** How many blocks up the hill each house stands. */
const HILLS = [0, 0, 1, 2, 1, 0, 1, 2, 3, 2];

export const HOUSES = HIRAGANA_SHOPS.map((shop, i) => ({ id: shop.id, x: FIRST + i * APART, y: BASE - HILLS[i] * BLOCK }));
export const houseX = (id: ShopArtId) => HOUSES.find((h) => h.id === id)!.x;

const LAST = HOUSES[HOUSES.length - 1].x;
export const GATE_X = 56;
/** Tama's own house, before the gate. */
export const TAMA_X = 22;
export const STALL_X = LAST + APART;

/** The train to the town leaves from here. */
export const STATION_X = STALL_X + 54;

export type LedgeKind = "crate" | "plank" | "roof";

const steps: Ground["steps"] = [{ from: 0, y: BASE }];
const ledges: (Ledge & { kind: LedgeKind })[] = [];
const all = [...HOUSES, { x: STALL_X, y: BASE - BLOCK }];
all.forEach(({ x, y }, i) => {
  const previous = steps[steps.length - 1].y;
  if (y !== previous) steps.push({ from: x - 26, y });
  if (i >= HOUSES.length) return;
  // Crates stand before every other house; planks hang over the gaps between.
  if (i % 3 === 0) ledges.push({ kind: "crate", x: x - 24, width: 8, y: y - 8 });
  ledges.push({ kind: "roof", x: x - 9, width: 18, y: y - 22 });
  if (i % 3 === 1) ledges.push({ kind: "plank", x: x + 18, width: 11, y: Math.min(y, all[i + 1].y) - 26 });
});

export const STREET = { width: STATION_X + 66, steps, ledges };
