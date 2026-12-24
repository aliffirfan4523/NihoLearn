import type { AreaId } from "@/lib/street/shops";

/** The other cats on the line. Say hello to one and Tama can swap places with it. */

export const CAT_IDS = ["kinako", "mikan", "kuro", "mugi", "tora", "buchi", "koko", "anzu"] as const;
export type CatId = (typeof CAT_IDS)[number];
export const isCat = (id: unknown): id is CatId => (CAT_IDS as readonly unknown[]).includes(id);

export interface StrayCat {
  id: CatId;
  /** As written under it, in romaji. */
  name: string;
  japanese: string;
  /** What kind of coat it has, as a word to learn. */
  coat: { japanese: string; romaji: string; english: string };
  about: string;
  area: AreaId;
  x: number;
  /** The way it looks: 1 is right. */
  facing: 1 | -1;
  /** Where to look for it. */
  where: string;
}

export const CATS: StrayCat[] = [
  { id: "kinako", name: "Kinako", japanese: "きなこ", coat: { japanese: "クリーム", romaji: "kuriimu", english: "cream" }, about: "A cream kitten with very big eyes. Kinako is sweet soybean flour.", area: "street", x: 129, facing: -1, where: "On your street, near the start." },
  { id: "mikan", name: "Mikan", japanese: "みかん", coat: { japanese: "ちゃトラ", romaji: "chatora", english: "orange tabby" }, about: "Always looks a little worried. A mikan is a mandarin orange.", area: "street", x: 591, facing: -1, where: "Further along your street." },
  { id: "kuro", name: "Kuro", japanese: "くろ", coat: { japanese: "くろしろ", romaji: "kuroshiro", english: "black and white" }, about: "Watches everyone from the shade. Kuro means black.", area: "katakana", x: 376, facing: -1, where: "On the katakana street." },
  { id: "mugi", name: "Mugi", japanese: "むぎ", coat: { japanese: "みけ", romaji: "mike", english: "three colours" }, about: "Likes a scratch behind the ear. Mugi means wheat.", area: "kanji", x: 376, facing: -1, where: "In the kanji town." },
  { id: "tora", name: "Tora", japanese: "とら", coat: { japanese: "キジトラ", romaji: "kijitora", english: "brown tabby" }, about: "Not impressed by anyone. Tora means tiger.", area: "town", x: 1145, facing: -1, where: "In the town, past the vending machine." },
  { id: "buchi", name: "Buchi", japanese: "ぶち", coat: { japanese: "しろくろ", romaji: "shirokuro", english: "white and black" }, about: "A nosy kitten with a black mark on the nose. Buchi means spotted.", area: "town", x: 574, facing: -1, where: "In the town, near the car." },
  { id: "koko", name: "Koko", japanese: "ココ", coat: { japanese: "シャムねこ", romaji: "shamu neko", english: "Siamese cat" }, about: "Blue eyes and dark ears, paws and tail. Has a lot to say.", area: "seaside", x: 352, facing: -1, where: "By the sea, near the shrine." },
  { id: "anzu", name: "Anzu", japanese: "あんず", coat: { japanese: "オレンジ", romaji: "orenji", english: "orange" }, about: "A fluffy kitten who sits very close. Anzu means apricot.", area: "seaside", x: 776, facing: -1, where: "By the sea, on the way to the boats." },
];
/** Its own recorded meow. Where they come from is on /sources. */
export const meowOf = (id: CatId) => `/meows/${id}.mp3`;

export const catOf = (id: CatId): StrayCat => CATS.find((cat) => cat.id === id)!;
