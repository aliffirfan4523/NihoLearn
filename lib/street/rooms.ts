import type { ThingArt } from "@/lib/street/room-art";
import type { ShopArtId } from "@/lib/street/pixels";
import { LONG_MARK } from "@/lib/street/shops";
import type { Ground } from "@/lib/street/walk";

/** What stands inside each house. A thing is only an outline until every letter of its word is written from memory. */

export interface Thing {
  word: string;
  romaji: string;
  /** How a word in kanji is read. */
  reading?: string;
  meaning: string;
  art: ThingArt;
  /** Small things stand on a table, pictures and windows hang on the wall. */
  on: "floor" | "table" | "wall";
}

const thing = (word: string, romaji: string, meaning: string, art: ThingArt, on: Thing["on"] = "floor"): Thing => ({ word, romaji, meaning, art, on });
const kanji = (word: string, reading: string, romaji: string, meaning: string, art: ThingArt, on: Thing["on"] = "floor"): Thing => ({ word, reading, romaji, meaning, art, on });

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

  wear: [thing("ウエア", "uea", "sportswear", "sportswear"), thing("エア", "ea", "air", "balloon", "table"), thing("エー", "ee", "the letter A", "letterA", "table")],
  cake: [thing("ケーキ", "keeki", "cake", "cake", "table"), thing("ココア", "kokoa", "cocoa", "cocoa", "table"), thing("キー", "kii", "key", "key", "wall")],
  iceCream: [thing("アイス", "aisu", "ice cream", "iceCream", "table"), thing("ソース", "soosu", "sauce", "sauce", "table"), thing("スキー", "sukii", "skis", "skis")],
  steak: [thing("ステーキ", "suteeki", "steak", "steak", "table"), thing("トースト", "toosuto", "toast", "toast", "table"), thing("コート", "kooto", "coat", "coat")],
  tennis: [thing("テニス", "tenisu", "tennis", "racket"), thing("ネクタイ", "nekutai", "tie", "tie", "wall"), thing("ノート", "nooto", "notebook", "notebook", "table")],
  coffee: [thing("コーヒー", "koohii", "coffee", "coffee", "table"), thing("ナイフ", "naifu", "knife", "knife", "table"), thing("ハート", "haato", "heart", "heart", "wall")],
  phone: [thing("スマホ", "sumaho", "smartphone", "smartphone", "table"), thing("マイク", "maiku", "microphone", "microphone"), thing("メモ", "memo", "note", "memo", "wall")],
  tyre: [thing("タイヤ", "taiya", "tyre", "tyre"), thing("ヨーヨー", "yooyoo", "yo-yo", "yoyo", "wall"), thing("ユニホーム", "yunihoomu", "uniform", "uniform")],
  hotel: [thing("タオル", "taoru", "towel", "towel"), thing("トイレ", "toire", "toilet", "toilet"), thing("カメラ", "kamera", "camera", "camera", "table")],
  tower: [thing("タワー", "tawaa", "tower", "towerModel"), thing("メロン", "meron", "melon", "melon", "table"), thing("ライオン", "raion", "lion", "lion")],

  dumplings: [kanji("一", "いち", "ichi", "one", "stickOne", "wall"), kanji("二", "に", "ni", "two", "stickTwo", "wall"), kanji("三", "さん", "san", "three", "stickThree", "wall")],
  mountain: [kanji("山", "やま", "yama", "mountain", "mountain", "wall"), kanji("川", "かわ", "kawa", "river", "river", "wall"), kanji("木", "き", "ki", "tree", "blossom")],
  pottery: [kanji("水", "みず", "mizu", "water", "bucket"), kanji("火", "ひ", "hi", "fire", "fire"), kanji("土", "つち", "tsuchi", "earth", "clay")],
  moon: [kanji("日", "ひ", "hi", "sun", "sun", "wall"), kanji("月", "つき", "tsuki", "moon", "moon", "wall"), kanji("雨", "あめ", "ame", "rain", "rain", "wall")],
  photo: [kanji("男", "おとこ", "otoko", "man", "man", "wall"), kanji("女", "おんな", "onna", "woman", "woman", "wall"), kanji("子", "こ", "ko", "child", "child", "wall")],
  school: [kanji("本", "ほん", "hon", "book", "openBook", "table"), kanji("学生", "がくせい", "gakusei", "student", "student", "wall"), kanji("日本", "にほん", "nihon", "Japan", "japan", "wall")],
  trains: [kanji("電車", "でんしゃ", "densha", "train", "modelTrain", "table"), kanji("車", "くるま", "kuruma", "car", "car"), kanji("電気", "でんき", "denki", "electric light", "lamp", "table")],
  bank: [kanji("百円", "ひゃくえん", "hyakuen", "100 yen", "coin", "table"), kanji("千円", "せんえん", "sen'en", "1,000 yen", "banknote", "table"), kanji("金", "きん", "kin", "gold", "gold", "table")],
  castle: [kanji("東", "ひがし", "higashi", "east", "east", "wall"), kanji("西", "にし", "nishi", "west", "west", "wall"), kanji("北", "きた", "kita", "north", "north", "wall")],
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

/** The letters of a word that have to be learned. The long mark comes with its word. */
export const lettersIn = (word: string) => [...new Set(word)].filter((letter) => letter !== LONG_MARK);
export const readingOf = ({ word, reading }: { word: string; reading?: string }) => reading ?? word;
