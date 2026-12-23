import type { GoodId } from "@/lib/street/goods";
import { BASE, type LedgeKind } from "@/lib/street/street-map";
import type { TownspersonId } from "@/lib/street/townsfolk";
import type { Ground, Ledge } from "@/lib/street/walk";

/** The town and the seaside down the line: what stands where, and what is inside. */

export type TownId = "town" | "seaside";
export type PlaceId =
  | "clothes" | "konbini" | "school" | "supermarket" | "police" | "ramen" | "library" | "post" | "hospital" | "bakery"
  | "aquarium" | "souvenir" | "shrine" | "onsen" | "beach";

/** Something in a room to learn the name of. */
export interface Fixture { art: "blackboard" | "desk" | "schoolbag" | "bicycle" | "map" | "phone" | "bookshelf" | "newspaper" | "computer" | "medicine" | "bed" | "wheelchair" | "penguin" | "jellyfish" | "turtle" | "bell" | "fortune" | "wishes" | "hotBath" | "towel" | "milk";
  word: string;
  romaji: string;
  meaning: string;
  on: "floor" | "wall" | "table";
  /** How it is used in Japan. */
  note?: string;
}

export type SightArt = "trafficLight" | "vending" | "postbox" | "cherryTree" | "stoneLantern" | "pine" | "parasol" | "boatSail" | "busStop" | "swings" | "bench" | "sandCastle" | "boat" | "lighthouse" | "gate";
/** Something outside to learn the name of. */
export interface Sight { art: SightArt; x: number; word: string; romaji: string; meaning: string; note?: string }

export interface Place {
  id: PlaceId;
  area: TownId;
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
  { id: "clothes", area: "town", x: 128, sign: "ふくや", romaji: "fukuya", meaning: "clothes shop", detail: "Something for Tama to wear.", host: "mori", goods: ["scarf", "glasses", "hat"], walls: ["#FFE6EC", "#F2B0C0"] },
  { id: "konbini", area: "town", x: 192, sign: "コンビニ", romaji: "konbini", meaning: "convenience store", detail: "Open day and night.", host: "satou", goods: ["onigiri", "tea", "ice"], walls: ["#FFFFFF", "#DCCEFC"] },
  {
    id: "school", area: "town", x: 266, sign: "がっこう", romaji: "gakkou", meaning: "school", detail: "Meet the teacher.", host: "teacher", visitor: "ken", walls: ["#FFF3DC", "#D9A875"],
    fixtures: [
      { art: "blackboard", word: "こくばん", romaji: "kokuban", meaning: "blackboard", on: "wall" },
      { art: "desk", word: "つくえ", romaji: "tsukue", meaning: "desk", on: "floor" },
      { art: "schoolbag", word: "ランドセル", romaji: "randoseru", meaning: "school bag", on: "floor" },
    ],
  },
  { id: "supermarket", area: "town", x: 344, sign: "スーパー", romaji: "suupaa", meaning: "supermarket", detail: "Food for you and your friends.", host: "suzuki", goods: ["apple", "sweets", "fish"], walls: ["#FFF0E0", "#FFC59A"] },
  {
    id: "police", area: "town", x: 408, sign: "こうばん", romaji: "kouban", meaning: "police box", detail: "Ask the way here.", host: "officer", walls: ["#E4ECFA", "#A9B8DC"],
    fixtures: [
      { art: "map", word: "ちず", romaji: "chizu", meaning: "map", on: "wall" },
      { art: "phone", word: "でんわ", romaji: "denwa", meaning: "telephone", on: "table" },
      { art: "bicycle", word: "じてんしゃ", romaji: "jitensha", meaning: "bicycle", on: "floor" },
    ],
  },
  { id: "ramen", area: "town", x: 464, sign: "ラーメン", romaji: "raamen", meaning: "ramen shop", detail: "Hot noodles at the counter.", host: "cook", goods: ["gyoza", "ramen", "rice"], walls: ["#F8E0C8", "#C08A5A"] },
  {
    id: "library", area: "town", x: 640, sign: "としょかん", romaji: "toshokan", meaning: "library", detail: "Quiet, please.", host: "ogawa", walls: ["#F6EBDD", "#B9805C"],
    fixtures: [
      { art: "bookshelf", word: "ほんだな", romaji: "hondana", meaning: "bookshelf", on: "floor" },
      { art: "newspaper", word: "しんぶん", romaji: "shinbun", meaning: "newspaper", on: "table" },
      { art: "computer", word: "パソコン", romaji: "pasokon", meaning: "computer", on: "table", note: "Short for personal computer." },
    ],
  },
  { id: "post", area: "town", x: 716, sign: "ゆうびんきょく", romaji: "yuubinkyoku", meaning: "post office", detail: "Cards and stamps for a letter home.", host: "hayashi", goods: ["postcard", "stamps", "envelope"], walls: ["#FFF3DC", "#E58A95"] },
  {
    id: "hospital", area: "town", x: 870, sign: "びょういん", romaji: "byouin", meaning: "hospital", detail: "See the doctor.", host: "itou", walls: ["#FFFFFF", "#C9D6F2"],
    fixtures: [
      { art: "bed", word: "ベッド", romaji: "beddo", meaning: "bed", on: "floor" },
      { art: "medicine", word: "くすり", romaji: "kusuri", meaning: "medicine", on: "table", note: "In Japanese you drink medicine: くすりを のむ." },
      { art: "wheelchair", word: "くるまいす", romaji: "kurumaisu", meaning: "wheelchair", on: "floor" },
    ],
  },
  { id: "bakery", area: "town", x: 934, sign: "パンや", romaji: "panya", meaning: "bakery", detail: "Fresh bread every morning.", host: "nakamura", goods: ["melonBread", "sandwich", "cake"], walls: ["#FFF0D6", "#E0A868"] },
  {
    id: "aquarium", area: "seaside", x: 140, sign: "すいぞくかん", romaji: "suizokukan", meaning: "aquarium", detail: "Penguins and jellyfish.", host: "umino", walls: ["#CFE0FA", "#6E8FD0"],
    fixtures: [
      { art: "penguin", word: "ペンギン", romaji: "pengin", meaning: "penguin", on: "floor" },
      { art: "jellyfish", word: "くらげ", romaji: "kurage", meaning: "jellyfish", on: "wall" },
      { art: "turtle", word: "かめ", romaji: "kame", meaning: "turtle", on: "floor" },
    ],
  },
  { id: "souvenir", area: "seaside", x: 212, sign: "おみやげや", romaji: "omiyageya", meaning: "souvenir shop", detail: "Something to bring home for others.", host: "fujita", goods: ["cracker", "daruma", "luckyCat"], walls: ["#FFE9D2", "#C98F62"] },
  {
    id: "shrine", area: "seaside", x: 318, sign: "じんじゃ", romaji: "jinja", meaning: "shrine", detail: "Make a wish.", host: "miko", walls: ["#FFF6E6", "#D06A5E"],
    fixtures: [
      { art: "bell", word: "すず", romaji: "suzu", meaning: "bell", on: "wall", note: "Ring it, bow twice, clap twice and bow once more." },
      { art: "fortune", word: "おみくじ", romaji: "omikuji", meaning: "paper fortune", on: "table", note: "だいきち is the best luck." },
      { art: "wishes", word: "えま", romaji: "ema", meaning: "wishing board", on: "wall", note: "People write a wish on it and hang it up." },
    ],
  },
  {
    id: "onsen", area: "seaside", x: 410, sign: "おんせん", romaji: "onsen", meaning: "hot spring", detail: "Shoes off, please.", host: "okami", walls: ["#F8E8D0", "#B07A4E"],
    fixtures: [
      { art: "hotBath", word: "おふろ", romaji: "ofuro", meaning: "bath", on: "floor", note: "Wash before you get in." },
      { art: "towel", word: "タオル", romaji: "taoru", meaning: "towel", on: "table", note: "It stays out of the water." },
      { art: "milk", word: "ぎゅうにゅう", romaji: "gyuunyuu", meaning: "milk", on: "table", note: "Many people drink a cold bottle after the bath." },
    ],
  },
  { id: "beach", area: "seaside", x: 482, sign: "うみのいえ", romaji: "umi no ie", meaning: "beach house", detail: "Food and showers by the sea, only in summer.", host: "nami", goods: ["shavedIce", "watermelon", "strawHat"], walls: ["#FFF0D6", "#E8B878"] },
];
export const placeOf = (id: string | null): Place | null => PLACES.find((place) => place.id === id) ?? null;

export const TOWN_STATION_X = 62;
export const CAR_X = 540;
/** Everyone out on the street in the town. */
export const OUTSIDE: { id: TownspersonId; x: number }[] = [
  { id: "stationWorker", x: 93 },
  { id: "tanaka", x: 160 },
  { id: "yui", x: 229 },
  { id: "sam", x: 308 },
  { id: "tetsu", x: 492 },
  { id: "kuroda", x: 513 },
  { id: "mei", x: 788 },
  { id: "matsuda", x: 830 },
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
  { kind: "crate", x: 606, width: 8, y: BASE - 8 },
  { kind: "roof", x: 617, width: 46, y: BASE - 26 },
  { kind: "plank", x: 667, width: 14, y: BASE - 30 },
  { kind: "roof", x: 699, width: 34, y: BASE - 24 },
  { kind: "crate", x: 738, width: 8, y: BASE - 8 },
  { kind: "crate", x: 908, width: 8, y: BASE - 8 },
  { kind: "roof", x: 921, width: 26, y: BASE - 24 },
  { kind: "crate", x: 1070, width: 8, y: BASE - 8 },
  { kind: "plank", x: 1084, width: 16, y: BASE - 18 },
  { kind: "crate", x: 1212, width: 8, y: BASE - 12 },
  { kind: "plank", x: 1226, width: 14, y: BASE - 24 },
  { kind: "plank", x: 1294, width: 16, y: BASE - 16 },
];
export const TOWN: Omit<Ground, "ledges"> & { ledges: (Ledge & { kind: LedgeKind })[] } = {
  width: 1384,
  steps: [{ from: 0, y: BASE }, { from: 236, y: HILL }, { from: 298, y: BASE }, { from: 384, y: HILL }, { from: 484, y: BASE }, { from: 838, y: HILL }, { from: 902, y: BASE }, { from: 1240, y: HILL }, { from: 1310, y: BASE }],
  ledges,
};
const SIGHTS: Sight[] = [
  { art: "busStop", x: 687, word: "バスてい", romaji: "basutei", meaning: "bus stop" },
  { art: "swings", x: 762, word: "ぶらんこ", romaji: "buranko", meaning: "swings" },
  { art: "bench", x: 808, word: "ベンチ", romaji: "benchi", meaning: "bench" },
  // The walk at the far end of town.
  { art: "trafficLight", x: 1040, word: "しんごう", romaji: "shingou", meaning: "traffic light", note: "Green is called あお, blue." },
  { art: "vending", x: 1110, word: "じどうはんばいき", romaji: "jidouhanbaiki", meaning: "vending machine" },
  { art: "postbox", x: 1180, word: "ポスト", romaji: "posuto", meaning: "postbox" },
  { art: "cherryTree", x: 1262, word: "さくら", romaji: "sakura", meaning: "cherry tree", note: "People picnic under it in spring." },
  { art: "stoneLantern", x: 1334, word: "とうろう", romaji: "tourou", meaning: "stone lantern" },
];

const STEP = BASE - 4;
const SHRINE = BASE - 8;
const SEASIDE: TownMap["ground"] = {
  width: 940,
  steps: [{ from: 0, y: BASE }, { from: 242, y: STEP }, { from: 286, y: SHRINE }, { from: 354, y: STEP }, { from: 378, y: BASE }, { from: 818, y: STEP }, { from: 872, y: BASE }],
  ledges: [
    { kind: "crate", x: 170, width: 8, y: BASE - 8 },
    { kind: "roof", x: 198, width: 28, y: BASE - 23 },
    { kind: "roof", x: 298, width: 40, y: SHRINE - 24 },
    { kind: "plank", x: 359, width: 14, y: STEP - 14 },
    { kind: "crate", x: 440, width: 8, y: BASE - 8 },
    { kind: "roof", x: 465, width: 34, y: BASE - 22 },
    { kind: "crate", x: 712, width: 8, y: BASE - 8 },
    { kind: "plank", x: 726, width: 16, y: BASE - 18 },
    { kind: "plank", x: 812, width: 16, y: BASE - 16 },
  ],
};

/** One stop of the line with places to go into. */
export interface TownMap {
  id: TownId;
  ground: Omit<Ground, "ledges"> & { ledges: (Ledge & { kind: LedgeKind })[] };
  stationX: number;
  places: Place[];
  outside: { id: TownspersonId; x: number }[];
  sights: Sight[];
}
const placesIn = (area: TownId) => PLACES.filter((place) => place.area === area);
export const TOWNS: Record<TownId, TownMap> = {
  town: { id: "town", ground: TOWN, stationX: TOWN_STATION_X, places: placesIn("town"), outside: OUTSIDE, sights: SIGHTS },
  seaside: {
    id: "seaside", ground: SEASIDE, stationX: 62, places: placesIn("seaside"),
    outside: [{ id: "linh", x: 99 }, { id: "ryou", x: 517 }, { id: "fisher", x: 574 }],
    sights: [
      { art: "gate", x: 264, word: "とりい", romaji: "torii", meaning: "shrine gate", note: "Bow a little before you walk through." },
      { art: "sandCastle", x: 546, word: "すなの しろ", romaji: "suna no shiro", meaning: "sand castle" },
      { art: "boat", x: 610, word: "ふね", romaji: "fune", meaning: "boat" },
      { art: "lighthouse", x: 662, word: "とうだい", romaji: "toudai", meaning: "lighthouse" },
      { art: "pine", x: 750, word: "まつ", romaji: "matsu", meaning: "pine tree" },
      { art: "parasol", x: 800, word: "パラソル", romaji: "parasoru", meaning: "beach umbrella" },
      { art: "boatSail", x: 890, word: "ヨット", romaji: "yotto", meaning: "sailing boat" },
    ],
  },
};
export const isTown = (area: string): area is TownId => Object.hasOwn(TOWNS, area);
