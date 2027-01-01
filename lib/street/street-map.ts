import { SHOP_HEIGHT, SHOP_WIDTH, type ShopArtId } from "@/lib/street/pixels";
import { roofOf } from "@/lib/street/roofs";
import { streetOf, STREETS, type Shop, type StreetId } from "@/lib/street/shops";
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

export interface House { id: ShopArtId; x: number; y: number }
export type LedgeKind = "crate" | "plank" | "roof";
export type StreetGround = Omit<Ground, "ledges"> & { ledges: (Ledge & { kind: LedgeKind })[] };

const place = (shops: Shop[], first: number, /** How many blocks up the hill each house stands. */ hills: number[]): House[] =>
  shops.map((shop, i) => ({ id: shop.id, x: first + i * APART, y: BASE - hills[i] * BLOCK }));

/** Level ground under every house, with crates, planks and roofs to climb. */
function ground(houses: House[], width: number, /** Whatever stands after the last house. */ end?: { x: number; y: number }): StreetGround {
  const steps: Ground["steps"] = [{ from: 0, y: BASE }];
  const ledges: StreetGround["ledges"] = [];
  const all = end ? [...houses, end] : houses;
  all.forEach((house, i) => {
    const { x, y } = house;
    const previous = steps[steps.length - 1].y;
    if (y !== previous) steps.push({ from: x - 26, y });
    if (i >= houses.length) return;
    const roof = roofOf((house as House).id);
    // Crates stand before every other house; planks hang over the gaps between.
    if (i % 3 === 0) ledges.push({ kind: "crate", x: x - 24, width: 8, y: y - 8 });
    ledges.push({ kind: "roof", x: x - SHOP_WIDTH / 2 + roof.from, width: roof.width, y: y - (SHOP_HEIGHT - 1) + roof.row });
    if (i % 3 === 1) ledges.push({ kind: "plank", x: x + 18, width: 11, y: Math.min(y, all[i + 1]?.y ?? y) - 26 });
  });
  return { width, steps, ledges };
}

export const HOUSES = place(STREETS.street, FIRST, [0, 0, 1, 2, 1, 0, 1, 2, 3, 2, 1, 0, 0, 1, 1]);

const LAST = HOUSES[HOUSES.length - 1].x;
export const GATE_X = 56;
/** Tama's own house, before the gate. */
export const TAMA_X = 22;
export const STALL_X = LAST + APART;

/** The train leaves from here. */
export const STATION_X = STALL_X + 54;
export const STREET = ground(HOUSES, STATION_X + 66, { x: STALL_X, y: BASE - BLOCK });

export interface StreetMap {
  houses: House[];
  ground: StreetGround;
  stationX: number;
  /** A board with every letter of the street, for the streets that have one. */
  boardX?: number;
}

/** The streets down the line begin at their station. */
function downTheLine(shops: Shop[], hills: number[]): StreetMap {
  const houses = place(shops, 170, hills);
  return { houses, ground: ground(houses, houses[houses.length - 1].x + 84), stationX: 62, boardX: 117 };
}

export const MAPS: Record<StreetId, StreetMap> = {
  street: { houses: HOUSES, ground: STREET, stationX: STATION_X },
  katakana: downTheLine(STREETS.katakana, [0, 1, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 1, 0]),
  kanji: downTheLine(STREETS.kanji, [0, 1, 2, 3, 2, 1, 1, 2, 3, 2, 1, 0, 0, 1, 2, 1, 0]),
};

export const houseAt = (id: ShopArtId): House => MAPS[streetOf(id)].houses.find((h) => h.id === id)!;
export const houseX = (id: ShopArtId) => houseAt(id).x;
