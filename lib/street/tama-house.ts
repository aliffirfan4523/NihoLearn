import type { ShopArtId } from "@/lib/street/pixels";
import { FLOOR, WALL_FOOT } from "@/lib/street/rooms";
import type { TownSave } from "@/lib/street/save";
import { HIRAGANA_SHOPS } from "@/lib/street/shops";
import { furnitureArt } from "@/lib/street/tama-house-art";
import type { Ground } from "@/lib/street/walk";

/** Tama's own house: words the learner can write become furniture. The Japanese still needs a fluent speaker's check. */

export interface Furniture {
  word: string;
  romaji: string;
  meaning: string;
  price: number;
  /** Small things stand on whatever is under them. Mats lie under everything. */
  on: "floor" | "small" | "wall" | "mat";
  /** How high its flat top is. Small things, and Tama, can stand on it. */
  top?: number;
}

const piece = (word: string, romaji: string, meaning: string, price: number, on: Furniture["on"] = "floor", top?: number): Furniture => ({ word, romaji, meaning, price, on, top });

/** In the order in which their letters are taught. Only the 46 basic hiragana. */
export const FURNITURE = {
  picture: piece("え", "e", "picture", 200, "wall"),
  maple: piece("うえき", "ueki", "potted plant", 250),
  chrysanthemum: piece("きく", "kiku", "chrysanthemum", 200),
  carp: piece("こい", "koi", "carp", 300, "wall"),
  chair: piece("いす", "isu", "chair", 300, "floor", 11),
  kokeshi: piece("こけし", "kokeshi", "wooden doll", 250, "small"),
  umbrella: piece("かさ", "kasa", "umbrella", 350),
  desk: piece("つくえ", "tsukue", "desk", 400, "floor", 13),
  clock: piece("とけい", "tokei", "clock", 500),
  kotatsu: piece("こたつ", "kotatsu", "heated table", 800, "floor", 12),
  drum: piece("たいこ", "taiko", "drum", 600),
  shelf: piece("たな", "tana", "shelf", 500, "floor", 19),
  flower: piece("はな", "hana", "flower", 200),
  star: piece("ほし", "hoshi", "star", 300, "wall"),
  box: piece("はこ", "hako", "box", 150),
  tatami: piece("たたみ", "tatami", "straw mat", 450, "mat"),
  luckyCat: piece("まねきねこ", "manekineko", "lucky cat", 700, "small"),
  slidingDoor: piece("ふすま", "fusuma", "sliding door", 600, "wall"),
  teacup: piece("ゆのみ", "yunomi", "teacup", 150, "small"),
  mountain: piece("やま", "yama", "mountain", 300, "wall"),
  pillow: piece("まくら", "makura", "pillow", 200, "small"),
  blossom: piece("さくら", "sakura", "cherry blossom", 500),
  lamp: piece("あかり", "akari", "lamp", 450),
  ball: piece("てまり", "temari", "thread ball", 250, "small"),
  futon: piece("ふとん", "futon", "bed on the floor", 700, "floor", 7),
  books: piece("ほん", "hon", "book", 800, "floor", 27),
  curtain: piece("のれん", "noren", "shop curtain", 350, "wall"),
  garden: piece("にわ", "niwa", "garden", 500, "wall"),
  kettle: piece("やかん", "yakan", "kettle", 300, "small"),
} satisfies Record<string, Furniture>;

export type FurnitureId = keyof typeof FURNITURE;
export const FURNITURE_IDS = Object.keys(FURNITURE) as FurnitureId[];
export const isFurniture = (id: string): id is FurnitureId => Object.hasOwn(FURNITURE, id);
export const furnitureOf = (id: FurnitureId): Furniture => FURNITURE[id];

/** Everything the learner owns: where its middle stands, or null while it is in the box. */
export type Home = Partial<Record<FurnitureId, number | null>>;

export const TAMA_WIDTH = 288;
/** Where the box with furniture stands, between the door and the free part of the room. */
export const FURNITURE_X = 42;
const LEFT = 58;
const RIGHT = TAMA_WIDTH - 6;

/** What hangs from the ceiling or stands as high as a door has its own height. */
const HANGS: Partial<Record<FurnitureId, number>> = { star: 6 + 26, carp: WALL_FOOT + 1, slidingDoor: FLOOR, curtain: 6 + 19 };

const spanOf = (id: FurnitureId, x: number) => {
  const half = furnitureArt(id).width / 2;
  return { from: x - half, to: x + half };
};

/** The nearest place where it touches nothing of its own kind. Null when there is none. */
export function freePlace(home: Home, id: FurnitureId, wanted: number): number | null {
  const { on } = furnitureOf(id);
  const half = furnitureArt(id).width / 2;
  const [first, last] = [Math.ceil(LEFT + half), Math.floor(RIGHT - half)];
  const taken = placed(home).filter((other) => other !== id && furnitureOf(other).on === on).map((other) => spanOf(other, home[other]!));
  const free = (x: number) => x >= first && x <= last && taken.every(({ from, to }) => x + half <= from || x - half >= to);
  const start = Math.round(Math.min(last, Math.max(first, wanted)));
  for (let away = 0; away <= last - first; away++) {
    if (free(start - away)) return start - away;
    if (free(start + away)) return start + away;
  }
  return null;
}

export const placed = (home: Home) => FURNITURE_IDS.filter((id) => typeof home[id] === "number");
/** Owned, and waiting in the box. */
export const stored = (home: Home) => FURNITURE_IDS.filter((id) => home[id] === null);

/** The lower edge of something that has a place. */
export function footOf(home: Home, id: FurnitureId): number {
  const { on } = furnitureOf(id);
  if (on === "wall") return HANGS[id] ?? WALL_FOOT;
  if (on !== "small") return FLOOR;
  const x = home[id]!;
  const tops = placed(home).filter((under) => {
    const { from, to } = spanOf(under, home[under]!);
    return furnitureOf(under).top !== undefined && from + 1 <= x && x <= to - 1;
  }).map((under) => FLOOR - furnitureOf(under).top!);
  return Math.min(FLOOR, ...tops);
}

const LAYERS: Furniture["on"][] = ["wall", "mat", "floor", "small"];
/** What stands where, from back to front. */
export const layout = (home: Home) =>
  LAYERS.flatMap((layer) => placed(home).filter((id) => furnitureOf(id).on === layer)).map((id) => ({ id, x: home[id]!, foot: footOf(home, id) }));

/** Things in front of or above each other would hide one another, so Tama reaches each of them a few steps apart. */
const STEP = 6;
export function reachPoints(home: Home): { id: FurnitureId; x: number }[] {
  const points = placed(home).map((id) => ({ id, x: home[id]! })).sort((a, b) => a.x - b.x);
  for (let i = 1; i < points.length; i++) points[i].x = Math.max(points[i].x, points[i - 1].x + STEP);
  // Whatever was pushed past the wall comes back, and pushes the others.
  let most = TAMA_WIDTH - 8;
  for (let i = points.length - 1; i >= 0; i--) {
    points[i].x = Math.min(points[i].x, most);
    most = points[i].x - STEP;
  }
  return points;
}

/** The floor, and everything Tama can jump onto. */
export function tamaRoom(home: Home): Ground {
  const ledges = placed(home).flatMap((id) => {
    const { top } = furnitureOf(id);
    if (top === undefined) return [];
    const { from, to } = spanOf(id, home[id]!);
    return [{ x: from + 1, width: to - from - 2, y: FLOOR - top }];
  });
  return { width: TAMA_WIDTH, steps: [{ from: 0, y: FLOOR }], ledges };
}

/** Letters of its word that are not written from memory yet. */
export const lettersToLearn = (id: FurnitureId, written: Set<string>) => [...new Set(furnitureOf(id).word)].filter((letter) => !written.has(letter));
/** The house on the street that teaches a letter. */
export const teacherOf = (letter: string): ShopArtId => HIRAGANA_SHOPS.find(({ letters }) => letters.includes(letter))!.id;

/** The letters to spell it with: its own, and a few others the learner can write. */
export function tilesFor(id: FurnitureId, written: Set<string>, random = Math.random): string[] {
  const own = [...furnitureOf(id).word];
  const others = [...written].filter((letter) => !own.includes(letter)).map((letter) => ({ letter, at: random() })).sort((a, b) => a.at - b.at).slice(0, Math.min(3, 8 - own.length)).map(({ letter }) => letter);
  return [...own, ...others].map((letter) => ({ letter, at: random() })).sort((a, b) => a.at - b.at).map(({ letter }) => letter);
}

/** One of each, and only with enough money. It arrives in the box. */
export function buyFurniture(save: TownSave, id: FurnitureId): TownSave {
  const { price } = furnitureOf(id);
  if (save.home[id] !== undefined || save.money < price) return save;
  return { ...save, money: save.money - price, home: { ...save.home, [id]: null } };
}

export const putFurniture = (save: TownSave, id: FurnitureId, x: number | null): TownSave => (save.home[id] === undefined ? save : { ...save, home: { ...save.home, [id]: x } });

/** Whatever is stored may be damaged, so only furniture that exists is kept, inside the room. */
export function cleanHome(value: unknown): Home {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter(([id]) => isFurniture(id)).map(([id, x]) => [id, Number.isInteger(x) && x >= LEFT && x <= RIGHT ? x : null]));
}
