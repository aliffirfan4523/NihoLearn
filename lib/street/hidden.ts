import { didToday, keepLetter, type Gain, type Outcome, type TownSave } from "@/lib/street/save";
import { HIRAGANA_SHOPS, KATAKANA_SHOPS } from "@/lib/street/shops";
import { SHOP_HEIGHT, type ShopArtId } from "@/lib/street/pixels";
import { roofOf } from "@/lib/street/roofs";
import { BASE, BLOCK, houseAt, MAPS } from "@/lib/street/street-map";
import { PLACES, TOWN } from "@/lib/street/town";
import { building } from "@/lib/street/town-art";
import { groundAt } from "@/lib/street/walk";

/**
 * Letters that hide behind roofs and trees. Each hiding place has a few letters of its own and shows one at a time:
 * once that one is written, the next comes out on another day.
 */

export const TILE_WIDTH = 10;
export const TILE_HEIGHT = 11;
/** How much of a tile shows above a roof. */
const PEEK = 6;

export interface HidingSpot {
  /** The middle of the tile. */
  x: number;
  /** The top of the tile. */
  y: number;
  /** Which way it leans out from behind something. */
  leans: "up" | "left";
  /** Tama has to stand at this height to reach it, such as on a roof. Left out, she can from anywhere below. */
  stand?: number;
}

export interface HidingPlace {
  id: string;
  /** The part of the map it is in. */
  area: string;
  letters: string[];
  /** The letters take turns at these. */
  spots: HidingSpot[];
}

export interface HiddenLetter extends HidingSpot { place: string; character: string }

/** Behind the roof with its highest point at `top`. */
const roof = (x: number, top: number, stand: number): HidingSpot => ({ x, y: top - PEEK, leans: "up", stand });
/** Left of the leaves of a tree on ground at `foot`. */
const besideTree = (x: number, foot: number): HidingSpot => ({ x, y: foot - 21, leans: "left" });
/** Over the lower branches on one side of its crown, where a house stands too close to look out beside it. */
const inTree = (x: number, foot: number, size = 1): HidingSpot => ({ x, y: foot - 28 * size, leans: "up" });

  // Someone stands by the right side of these two houses' trees.
const LEFT_OF_TREE = [1, 7];

/** How high the cat stands on a house. */
const roofY = (id: ShopArtId) => {
  const { y } = houseAt(id);
  return y - (SHOP_HEIGHT - 1) + roofOf(id).row;
};

const STREET_PLACES = HIRAGANA_SHOPS.map((shop, i): HidingPlace => {
  const { x, y } = houseAt(shop.id);
  const onRoof = roof(x + 5, y - 27, roofY(shop.id));
  // Every other tree is a little larger.
  const byTree = LEFT_OF_TREE.includes(i) ? besideTree(x + 16, y) : i % 2 ? inTree(x + 34, y, 1.1) : inTree(x + 32, y);
  return { id: shop.id, area: "street", letters: shop.letters, spots: i % 2 ? [byTree, onRoof] : [onRoof, byTree] };
});

/** On the roof of a building in the town. `from` is counted from its middle. */
function townRoof(id: (typeof PLACES)[number]["id"], from: number): HidingSpot {
  const x = PLACES.find((place) => place.id === id)!.x + from;
  const foot = groundAt(TOWN, x);
  const ledge = TOWN.ledges.find((l) => l.kind === "roof" && l.x <= x && x <= l.x + l.width)!;
  return roof(x, foot - building(id).picture.height, ledge.y);
}

/** The letters with two small strokes or a circle are a train ride away. */
const TOWN_PLACES: HidingPlace[] = [
  { id: "town-ga", area: "town", letters: [..."がぎぐげご"], spots: [besideTree(150, BASE), townRoof("clothes", -5)] },
  { id: "town-za", area: "town", letters: [..."ざじずぜぞ"], spots: [townRoof("konbini", -9), besideTree(30, BASE)] },
  { id: "town-da", area: "town", letters: [..."だぢづでど"], spots: [inTree(296, BASE), townRoof("police", -5)] },
  { id: "town-ba", area: "town", letters: [..."ばびぶべぼ"], spots: [townRoof("supermarket", 8), inTree(391, BASE - BLOCK)] },
  { id: "town-pa", area: "town", letters: [..."ぱぴぷぺぽ"], spots: [inTree(575, BASE), townRoof("ramen", 4)] },
];

/** In the tree after a house down the line and behind its roof. Someone stands by every other tree, so there both are on the roof. */
function downTheLine(id: ShopArtId, area: "katakana" | "kanji"): HidingSpot[] {
  const { x, y } = houseAt(id);
  const taken = MAPS[area].houses.findIndex((house) => house.id === id) % 2 === 1;
  return [taken ? roof(x - 5, y - 27, roofY(id)) : inTree(x + 32, y), roof(x + 5, y - 27, roofY(id))];
}

const KATAKANA_PLACES = KATAKANA_SHOPS.map((shop): HidingPlace => ({ id: shop.id, area: "katakana", letters: shop.letters, spots: downTheLine(shop.id, "katakana") }));

const VOICED: [ShopArtId, string][] = [["mountain", "ガギグゲゴ"], ["moon", "ザジズゼゾ"], ["photo", "ダヂヅデド"], ["trains", "バビブベボ"], ["bank", "パピプペポ"]];
const KANJI_PLACES = VOICED.map(([id, letters]): HidingPlace => ({ id: `kanji-${id}`, area: "kanji", letters: [...letters], spots: downTheLine(id, "kanji") }));

export const HIDING_PLACES: HidingPlace[] = [...STREET_PLACES, ...TOWN_PLACES, ...KATAKANA_PLACES, ...KANJI_PLACES];

const mark = (place: string) => `letter ${place}`;

/** Every letter that is out in one part of the map today. */
export function hiddenIn(area: string, save: TownSave, day: string): HiddenLetter[] {
  return HIDING_PLACES.flatMap((place) => {
    if (place.area !== area || didToday(save, mark(place.id), day)) return [];
    const at = place.letters.findIndex((letter) => !save.found.includes(letter));
    return at < 0 ? [] : [{ ...place.spots[at % place.spots.length], place: place.id, character: place.letters[at] }];
  });
}

/** A hidden letter has been written, so it is kept. The last one of its row pays extra. */
export function findLetter(save: TownSave, place: string, character: string, day: string): [TownSave, Gain & { row?: string[] }] {
  const { letters } = HIDING_PLACES.find((p) => p.id === place)!;
  const last = letters.every((letter) => letter === character || save.found.includes(letter));
  const [next, gain]: Outcome = keepLetter(save, mark(place), character, last, day);
  return [next, last && !gain.already ? { ...gain, row: letters } : gain];
}

/** How many letters have been found in each part of the map, and how many hide there in all. */
export function countFound(save: TownSave, area?: string) {
  const letters = HIDING_PLACES.filter((place) => !area || place.area === area).flatMap((place) => place.letters);
  return { found: letters.filter((letter) => save.found.includes(letter)).length, all: letters.length };
}
