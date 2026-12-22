import type { ShopArtId } from "@/lib/street/pixels";
import { readingOf, ROOM_THINGS, type Thing } from "@/lib/street/rooms";
import { ALL_SHOPS, STREETS, streetOf, type StreetId } from "@/lib/street/shops";

/** The townspeople on the three streets, and the small jobs they have for Tama. The Japanese still needs a fluent speaker's check. */

export type PersonId = "granny" | "chef" | "student" | "florist" | "postman" | "painter"
  | "tourist" | "clerk" | "singer" | "runner" | "driver"
  | "monk" | "dancer" | "carpenter" | "samurai";

export interface Person {
  id: PersonId;
  /** As in "Take it to the chef". */
  name: string;
  street: StreetId;
  x: number;
  /** What they ask for, in this order. */
  wants: string[];
}

/** Everyone stands clear of the doors, crates and machines in street-map.ts. */
export const PEOPLE: Person[] = [
  { id: "granny", name: "the old lady", street: "street", x: 77, wants: ["え", "いぬ", "もち", "さくら"] },
  { id: "chef", name: "the chef", street: "street", x: 186, wants: ["かき", "いか", "さけ", "まめ"] },
  { id: "student", name: "the student", street: "street", x: 271, wants: ["あお", "くつ", "つくえ", "ほん"] },
  { id: "florist", name: "the gardener", street: "street", x: 356, wants: ["きく", "はな", "はち", "はこ"] },
  { id: "postman", name: "the postman", street: "street", x: 462, wants: ["とけい", "おかね", "ふく", "とり"] },
  { id: "painter", name: "the painter", street: "street", x: 547, wants: ["すし", "にく", "のみもの", "わに"] },

  { id: "tourist", name: "the tourist", street: "katakana", x: 246, wants: ["ケーキ", "アイス", "カメラ", "メロン"] },
  { id: "clerk", name: "the office clerk", street: "katakana", x: 331, wants: ["コート", "ネクタイ", "コーヒー", "スマホ"] },
  { id: "singer", name: "the singer", street: "katakana", x: 416, wants: ["ココア", "トースト", "マイク"] },
  { id: "runner", name: "the runner", street: "katakana", x: 522, wants: ["ウエア", "タオル", "ユニホーム"] },
  { id: "driver", name: "the taxi driver", street: "katakana", x: 607, wants: ["キー", "ステーキ", "タイヤ", "ライオン"] },

  { id: "monk", name: "the monk", street: "kanji", x: 246, wants: ["木", "水", "本"] },
  { id: "dancer", name: "the dancer", street: "kanji", x: 331, wants: ["山", "月", "電気"] },
  { id: "carpenter", name: "the carpenter", street: "kanji", x: 416, wants: ["土", "車", "百円"] },
  { id: "samurai", name: "the samurai", street: "kanji", x: 522, wants: ["金", "電車", "千円"] },
];
export const personOf = (id: PersonId) => PEOPLE.find((p) => p.id === id)!;

/** Things people have lost: "Where is the dog?" Everything else is "Some meat, please". */
const LOST = new Set(["いぬ", "さくら", "くつ", "はち", "おかね", "とり", "わに", "カメラ", "スマホ", "キー", "ライオン", "車", "山", "月", "電車"]);

/** The usual spelling, so that the voice reads the sentence naturally. */
const SPELLING: Record<string, string> = {
  え: "絵", あお: "青", かき: "柿", きく: "菊", さけ: "鮭", とけい: "時計", つくえ: "机", くつ: "靴", にく: "肉", おかね: "お金", いぬ: "犬",
  はな: "花", はち: "蜂", はこ: "箱", まめ: "豆", のみもの: "飲み物", ふく: "服", とり: "鳥", さくら: "桜", ほん: "本", わに: "ワニ",
};

export interface Request { japanese: string; /** The same in kana, when there is kanji in it. */ kana?: string; romaji: string; spoken: string }

/** Politely, or the way a friend asks. */
export function askFor(thing: Thing, friend = false): Request {
  const lost = LOST.has(thing.word);
  const [before, after, romaji] = lost
    ? friend ? ["は ", "どこ？", "wa doko?"] : ["は ", "どこですか。", "wa doko desu ka"]
    : friend ? ["、", "ちょうだい！", "choudai!"] : ["を ", "ください。", "o kudasai"];
  const ask = (word: string) => `${word}${before}${after}`;
  return {
    japanese: ask(thing.word),
    kana: thing.reading && ask(thing.reading),
    romaji: `${thing.romaji}${!lost && friend ? "," : ""} ${romaji}`,
    spoken: ask(SPELLING[thing.word] ?? readingOf(thing)).replace(" ", ""),
  };
}

const PLACES = new Map(ALL_SHOPS.flatMap((shop) => ROOM_THINGS[shop.id].map((thing) => [thing.word, { thing, house: shop.id, place: shop.place }] as const)));

export const findThing = (word: string): { thing: Thing; house: ShopArtId; place: string } | undefined => PLACES.get(word);

/** Words that can be asked for on one street: everything up to the row being learned, and one row more. */
export function askable(houses: { id: ShopArtId; open: boolean }[]): Set<string> {
  const next = houses.findIndex((house) => !house.open);
  const near = next < 0 ? houses : houses.slice(0, next + 2);
  return new Set(near.flatMap(({ id }) => ROOM_THINGS[id].map(({ word }) => word)));
}

/** What someone asks for next: the word brought to them least often. Null when the learner has not come far enough. */
export function nextWant(person: Person, words: Set<string>, done: Record<string, number>): string | null {
  const ready = person.wants.filter((word) => words.has(word));
  if (ready.length === 0) return null;
  return ready.reduce((best, word) => ((done[word] ?? 0) < (done[best] ?? 0) ? word : best));
}

/** The letters to learn before someone has a job. */
export const lettersBefore = (person: Person): string => {
  const shops = STREETS[person.street];
  const first = shops.findIndex(({ id }) => ROOM_THINGS[id].some(({ word }) => person.wants.includes(word)));
  return shops[Math.max(0, first - 2)].letters.join("");
};

/** The street a wanted thing is on. */
export const streetOfWord = (word: string): StreetId => streetOf(findThing(word)!.house);
