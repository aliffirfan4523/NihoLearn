import type { ShopArtId } from "@/lib/street/pixels";

export interface Shop {
  id: ShopArtId;
  /** The word on the sign. Every letter is taught by the time the shop opens. */
  sign: string;
  romaji: string;
  meaning: string;
  /** What kind of place it is, for sentences such as "にく, the butcher, is next". */
  place: string;
  /** The story inside, once the shop is open. */
  storyId?: string;
  /** The kana row that opens this shop when each letter is written from memory. */
  letters: string[];
}

const shop = (id: ShopArtId, sign: string, romaji: string, meaning: string, place: string, letters: string, storyId?: string): Shop => ({
  id,
  sign,
  romaji,
  meaning,
  place,
  storyId,
  letters: [...letters],
});

export const HIRAGANA_SHOPS: Shop[] = [
  shop("house", "いえ", "ie", "house", "your house", "あいうえお", "story_tama_me"),
  shop("persimmon", "かき", "kaki", "persimmon", "the fruit stand", "かきくけこ", "story_my_house"),
  shop("sushi", "すし", "sushi", "sushi", "the sushi shop", "さしすせそ", "story_morning_routine"),
  shop("clock", "とけい", "tokei", "clock", "the clock shop", "たちつてと", "story_ramen_shop"),
  shop("butcher", "にく", "niku", "meat", "the butcher", "なにぬねの"),
  shop("flower", "はな", "hana", "flower", "the flower shop", "はひふへほ"),
  shop("riceCake", "もち", "mochi", "rice cake", "the rice cake shop", "まみむめも"),
  shop("bath", "ゆ", "yu", "hot bath", "the bath house", "やゆよ"),
  shop("bird", "とり", "tori", "bird", "the bird shop", "らりるれろ"),
  shop("book", "ほん", "hon", "book", "the bookshop", "わをん"),
];
