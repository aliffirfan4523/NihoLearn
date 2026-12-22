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
  /** The name of that row in the database, such as "ka". */
  row: string;
  /** The kana row that opens this shop when each letter is written from memory. */
  letters: string[];
}

const shop = (id: ShopArtId, sign: string, romaji: string, meaning: string, place: string, row: string, letters: string, storyId?: string): Shop => ({
  id,
  sign,
  romaji,
  meaning,
  place,
  storyId,
  row,
  letters: [...letters],
});

export const HIRAGANA_SHOPS: Shop[] = [
  shop("house", "いえ", "ie", "house", "your house", "a", "あいうえお", "story_tama_me"),
  shop("persimmon", "かき", "kaki", "persimmon", "the fruit stand", "ka", "かきくけこ", "story_my_house"),
  shop("sushi", "すし", "sushi", "sushi", "the sushi shop", "sa", "さしすせそ", "story_morning_routine"),
  shop("clock", "とけい", "tokei", "clock", "the clock shop", "ta", "たちつてと", "story_ramen_shop"),
  shop("butcher", "にく", "niku", "meat", "the butcher", "na", "なにぬねの", "story_butcher"),
  shop("flower", "はな", "hana", "flower", "the flower shop", "ha", "はひふへほ", "story_flowers"),
  shop("riceCake", "もち", "mochi", "rice cake", "the rice cake shop", "ma", "まみむめも", "story_mochi_rumour"),
  shop("bath", "ゆ", "yu", "hot bath", "the bath house", "ya", "やゆよ", "story_public_bath"),
  shop("bird", "とり", "tori", "bird", "the bird shop", "ra", "らりるれろ", "story_balcony_bird"),
  shop("book", "ほん", "hon", "book", "the bookshop", "wa", "わをん", "story_first_book"),
];
