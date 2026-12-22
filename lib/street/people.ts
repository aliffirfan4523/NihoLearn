import type { ShopArtId } from "@/lib/street/pixels";
import { ROOM_THINGS, type Thing } from "@/lib/street/rooms";
import { HIRAGANA_SHOPS } from "@/lib/street/shops";

/** The townspeople on the street, and the small jobs they have for Tama. The Japanese still needs a fluent speaker's check. */

export type PersonId = "granny" | "chef" | "student" | "florist" | "postman" | "painter";

export interface Person {
  id: PersonId;
  /** As in "Take it to the chef". */
  name: string;
  x: number;
  /** What they ask for, in this order. */
  wants: string[];
}

/** Everyone stands clear of the doors, crates and machines in street-map.ts. */
export const PEOPLE: Person[] = [
  { id: "granny", name: "the old lady", x: 77, wants: ["え", "いぬ", "もち", "さくら"] },
  { id: "chef", name: "the chef", x: 186, wants: ["かき", "いか", "さけ", "まめ"] },
  { id: "student", name: "the student", x: 271, wants: ["あお", "くつ", "つくえ", "ほん"] },
  { id: "florist", name: "the gardener", x: 356, wants: ["きく", "はな", "はち", "はこ"] },
  { id: "postman", name: "the postman", x: 462, wants: ["とけい", "おかね", "ふく", "とり"] },
  { id: "painter", name: "the painter", x: 547, wants: ["すし", "にく", "のみもの", "わに"] },
];

/** Things people have lost: "Where is the dog?" Everything else is "Some meat, please". */
const LOST = new Set(["いぬ", "さくら", "くつ", "はち", "おかね", "とり", "わに"]);

/** The usual spelling, so that the voice reads the sentence naturally. */
const SPELLING: Record<string, string> = {
  え: "絵", あお: "青", かき: "柿", きく: "菊", さけ: "鮭", とけい: "時計", つくえ: "机", くつ: "靴", にく: "肉", おかね: "お金", いぬ: "犬",
  はな: "花", はち: "蜂", はこ: "箱", まめ: "豆", のみもの: "飲み物", ふく: "服", とり: "鳥", さくら: "桜", ほん: "本", わに: "ワニ",
};

export interface Request { japanese: string; romaji: string; spoken: string }

/** Politely, or the way a friend asks. */
export function askFor({ word, romaji }: Thing, friend = false): Request {
  const spelled = SPELLING[word] ?? word;
  if (LOST.has(word)) {
    return friend
      ? { japanese: `${word}は どこ？`, romaji: `${romaji} wa doko?`, spoken: `${spelled}はどこ？` }
      : { japanese: `${word}は どこですか。`, romaji: `${romaji} wa doko desu ka`, spoken: `${spelled}はどこですか。` };
  }
  return friend
    ? { japanese: `${word}を ちょうだい！`, romaji: `${romaji} o choudai!`, spoken: `${spelled}をちょうだい！` }
    : { japanese: `${word}を ください。`, romaji: `${romaji} o kudasai`, spoken: `${spelled}をください。` };
}

const PLACES = new Map(HIRAGANA_SHOPS.flatMap((shop) => ROOM_THINGS[shop.id].map((thing) => [thing.word, { thing, house: shop.id, place: shop.place }] as const)));

export const findThing = (word: string): { thing: Thing; house: ShopArtId; place: string } | undefined => PLACES.get(word);

/** Words that can be asked for: everything up to the row being learned, and one row more. */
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

/** The row to learn before someone has a job. */
export const lettersBefore = (person: Person): string => {
  const first = HIRAGANA_SHOPS.findIndex(({ id }) => ROOM_THINGS[id].some(({ word }) => person.wants.includes(word)));
  return HIRAGANA_SHOPS[Math.max(0, first - 2)].letters.join("");
};
