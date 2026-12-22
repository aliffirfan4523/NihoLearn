import type { ThingArt } from "@/lib/street/room-art";
import type { ShopArtId } from "@/lib/street/pixels";
import type { Ground } from "@/lib/street/walk";

/** What stands inside each house. A thing is only an outline until every letter of its word is written from memory. */

export interface Thing {
  word: string;
  romaji: string;
  meaning: string;
  art: ThingArt;
  /** Small things stand on a table, pictures and windows hang on the wall. */
  on: "floor" | "table" | "wall";
}

const thing = (word: string, romaji: string, meaning: string, art: ThingArt, on: Thing["on"] = "floor"): Thing => ({ word, romaji, meaning, art, on });

/** Each word uses only letters from its own row and the rows before it. */
export const ROOM_THINGS: Record<ShopArtId, [Thing, Thing, Thing]> = {
  house: [thing("え", "e", "picture", "picture", "wall"), thing("あお", "ao", "blue", "blue", "table"), thing("いえ", "ie", "house", "house", "table")],
  persimmon: [thing("かき", "kaki", "persimmon", "persimmon", "table"), thing("きく", "kiku", "chrysanthemum", "chrysanthemum"), thing("おおきい", "ookii", "big", "big")],
  sushi: [thing("すし", "sushi", "sushi", "sushi", "table"), thing("さけ", "sake", "salmon", "salmon", "table"), thing("いか", "ika", "squid", "squid", "wall")],
  clock: [thing("とけい", "tokei", "clock", "clock"), thing("つくえ", "tsukue", "desk", "desk"), thing("くつ", "kutsu", "shoes", "shoes")],
  butcher: [thing("にく", "niku", "meat", "meat", "table"), thing("おかね", "okane", "money", "money", "table"), thing("いぬ", "inu", "dog", "dog")],
  flower: [thing("はな", "hana", "flower", "flower"), thing("はち", "hachi", "bee", "bee", "wall"), thing("はこ", "hako", "box", "box")],
  riceCake: [thing("もち", "mochi", "rice cake", "mochi", "table"), thing("まめ", "mame", "beans", "beans", "table"), thing("のみもの", "nomimono", "a drink", "drink", "table")],
  bath: [thing("やま", "yama", "mountain", "mountain", "wall"), thing("ゆ", "yu", "hot water, hot bath", "bath"), thing("ふく", "fuku", "clothes", "clothes")],
  bird: [thing("とり", "tori", "bird", "bird"), thing("そら", "sora", "sky", "sky", "wall"), thing("さくら", "sakura", "cherry blossom", "blossom")],
  book: [thing("ほん", "hon", "book", "books"), thing("にわ", "niwa", "garden", "garden", "wall"), thing("わに", "wani", "crocodile", "crocodile")],
};

export const ROOM_VIEW = 72;
export const ROOM_DEPTH = 120;
export const FLOOR = 56;
export const ROOM: Ground = { width: 208, steps: [{ from: 0, y: FLOOR }], ledges: [] };
export const DOOR_X = 15;
export const BOARD_X = 46;
export const THINGS_X = [79, 105, 131];
export const BOOK_X = 155;
/** The shopkeeper or neighbour. */
export const HOST_X = 188;
/** The lower edge of pictures and windows on the wall. */
export const WALL_FOOT = FLOOR - 17;
export const TABLE_TOP = FLOOR - 9;
export const BOARD_TOP = 26;

export const thingFoot = ({ on }: Pick<Thing, "on">) => (on === "wall" ? WALL_FOOT : on === "table" ? TABLE_TOP : FLOOR);
