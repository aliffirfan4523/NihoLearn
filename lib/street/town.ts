import type { GoodId } from "@/lib/street/goods";
import { BASE, type LedgeKind } from "@/lib/street/street-map";
import type { TownspersonId } from "@/lib/street/townsfolk";
import type { Ground, Ledge } from "@/lib/street/walk";

/** The town one stop down the line: what stands where, and what is inside. */

export type PlaceId = "clothes" | "konbini" | "school" | "supermarket" | "police" | "ramen";

/** Something in a room to learn the name of. */
export interface Fixture { art: "blackboard" | "desk" | "schoolbag" | "bicycle" | "map" | "phone"; word: string; romaji: string; meaning: string; on: "floor" | "wall" | "table" }

export interface Place {
  id: PlaceId;
  /** Its middle on the street. */
  x: number;
  sign: string;
  romaji: string;
  meaning: string;
  detail: string;
  host: TownspersonId;
  visitor?: TownspersonId;
  goods?: [GoodId, GoodId, GoodId];
  fixtures?: [Fixture, Fixture, Fixture];
  /** Wall and lower boards. */
  walls: [string, string];
}

export const PLACES: Place[] = [
  { id: "clothes", x: 128, sign: "ふくや", romaji: "fukuya", meaning: "clothes shop", detail: "Something for Tama to wear.", host: "mori", goods: ["scarf", "glasses", "hat"], walls: ["#FFE6EC", "#F2B0C0"] },
  { id: "konbini", x: 192, sign: "コンビニ", romaji: "konbini", meaning: "convenience store", detail: "Open day and night.", host: "satou", goods: ["onigiri", "tea", "ice"], walls: ["#FFFFFF", "#DCCEFC"] },
  {
    id: "school", x: 266, sign: "がっこう", romaji: "gakkou", meaning: "school", detail: "Meet the teacher.", host: "teacher", visitor: "ken", walls: ["#FFF3DC", "#D9A875"],
    fixtures: [
      { art: "blackboard", word: "こくばん", romaji: "kokuban", meaning: "blackboard", on: "wall" },
      { art: "desk", word: "つくえ", romaji: "tsukue", meaning: "desk", on: "floor" },
      { art: "schoolbag", word: "ランドセル", romaji: "randoseru", meaning: "school bag", on: "floor" },
    ],
  },
  { id: "supermarket", x: 344, sign: "スーパー", romaji: "suupaa", meaning: "supermarket", detail: "Food for you and your friends.", host: "suzuki", goods: ["apple", "sweets", "fish"], walls: ["#FFF0E0", "#FFC59A"] },
  {
    id: "police", x: 408, sign: "こうばん", romaji: "kouban", meaning: "police box", detail: "Ask the way here.", host: "officer", walls: ["#E4ECFA", "#A9B8DC"],
    fixtures: [
      { art: "map", word: "ちず", romaji: "chizu", meaning: "map", on: "wall" },
      { art: "phone", word: "でんわ", romaji: "denwa", meaning: "telephone", on: "table" },
      { art: "bicycle", word: "じてんしゃ", romaji: "jitensha", meaning: "bicycle", on: "floor" },
    ],
  },
  { id: "ramen", x: 464, sign: "ラーメン", romaji: "raamen", meaning: "ramen shop", detail: "Hot noodles at the counter.", host: "cook", goods: ["gyoza", "ramen", "rice"], walls: ["#F8E0C8", "#C08A5A"] },
];
export const placeOf = (id: string | null): Place | null => PLACES.find((place) => place.id === id) ?? null;

export const TOWN_STATION_X = 62;
export const CAR_X = 540;
/** Everyone out on the street. */
export const OUTSIDE: { id: TownspersonId; x: number }[] = [
  { id: "stationWorker", x: 93 },
  { id: "tanaka", x: 160 },
  { id: "yui", x: 229 },
  { id: "sam", x: 308 },
  { id: "tetsu", x: 492 },
  { id: "kuroda", x: 513 },
];

const HILL = BASE - 4;
const ledges: (Ledge & { kind: LedgeKind })[] = [
  { kind: "crate", x: 104, width: 8, y: BASE - 8 },
  { kind: "roof", x: 117, width: 22, y: BASE - 24 },
  { kind: "plank", x: 145, width: 14, y: BASE - 27 },
  { kind: "roof", x: 174, width: 36, y: BASE - 22 },
  { kind: "crate", x: 213, width: 8, y: BASE - 8 },
  { kind: "roof", x: 323, width: 42, y: BASE - 24 },
  { kind: "crate", x: 370, width: 8, y: BASE - 8 },
  { kind: "roof", x: 398, width: 20, y: HILL - 22 },
  { kind: "plank", x: 426, width: 14, y: HILL - 26 },
  { kind: "roof", x: 453, width: 22, y: HILL - 23 },
];
export const TOWN: Omit<Ground, "ledges"> & { ledges: (Ledge & { kind: LedgeKind })[] } = {
  width: 612,
  steps: [{ from: 0, y: BASE }, { from: 236, y: HILL }, { from: 298, y: BASE }, { from: 384, y: HILL }, { from: 484, y: BASE }],
  ledges,
};
