import type { ShopArtId } from "@/lib/street/pixels";

/** The three streets of houses that open as the learner writes. The town and the seaside have shops of their own. */
export type StreetId = "street" | "katakana" | "kanji";
export type AreaId = StreetId | "town" | "seaside";

export interface Shop {
  id: ShopArtId;
  /** The word on the sign. Every letter is taught by the time the shop opens. */
  sign: string;
  romaji: string;
  /** How a sign in kanji is read. */
  reading?: string;
  meaning: string;
  /** What kind of place it is, for sentences such as "にく, the butcher, is next". */
  place: string;
  /** The story inside, once the shop is open. */
  storyId?: string;
  /** The name of that row in the database, such as "ka". Empty for kanji, which have no rows. */
  row: string;
  /** The kana row, or the few kanji, that open this shop when each is written from memory. */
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

export const KATAKANA_SHOPS: Shop[] = [
  shop("wear", "ウエア", "uea", "sportswear", "the sportswear shop", "a", "アイウエオ"),
  shop("cake", "ケーキ", "keeki", "cake", "the cake shop", "ka", "カキクケコ"),
  shop("iceCream", "アイス", "aisu", "ice cream", "the ice cream shop", "sa", "サシスセソ"),
  shop("steak", "ステーキ", "suteeki", "steak", "the steak house", "ta", "タチツテト"),
  shop("tennis", "テニス", "tenisu", "tennis", "the tennis shop", "na", "ナニヌネノ"),
  shop("coffee", "コーヒー", "koohii", "coffee", "the coffee shop", "ha", "ハヒフヘホ"),
  shop("phone", "スマホ", "sumaho", "smartphone", "the phone shop", "ma", "マミムメモ"),
  shop("tyre", "タイヤ", "taiya", "tyre", "the garage", "ya", "ヤユヨ"),
  shop("hotel", "ホテル", "hoteru", "hotel", "the hotel", "ra", "ラリルレロ"),
  shop("tower", "タワー", "tawaa", "tower", "the tower", "wa", "ワヲン"),
];

const kanjiShop = (id: ShopArtId, sign: string, reading: string, romaji: string, meaning: string, place: string, letters: string): Shop => ({ ...shop(id, sign, romaji, meaning, place, "", letters), reading });

/** Further along the first two streets: the letters with two small strokes or a circle. */
export const VOICED_HIRAGANA_SHOPS: Shop[] = [
  shop("locksmith", "かぎ", "kagi", "key", "the locksmith", "ga", "がぎぐげご"),
  shop("toys", "ぞう", "zou", "elephant", "the toy shop", "za", "ざじずぜぞ"),
  shop("windows", "まど", "mado", "window", "the window maker", "da", "だぢづでど"),
  shop("bags", "かばん", "kaban", "bag", "the bag shop", "ba", "ばびぶべぼ"),
  shop("pudding", "ぷりん", "purin", "pudding", "the pudding shop", "pa", "ぱぴぷぺぽ"),
];

export const VOICED_KATAKANA_SHOPS: Shop[] = [
  shop("guitar", "ギター", "gitaa", "guitar", "the guitar shop", "ga", "ガギグゲゴ"),
  shop("radio", "ラジオ", "rajio", "radio", "the radio shop", "za", "ザジズゼゾ"),
  shop("doors", "ドア", "doa", "door", "the door shop", "da", "ダヂヅデド"),
  shop("bananas", "バナナ", "banana", "banana", "the banana stall", "ba", "バビブベボ"),
  shop("bakery2", "パン", "pan", "bread", "the bread shop", "pa", "パピプペポ"),
];

/** N5 kanji only. Every sign and every thing inside uses kanji from its own house and the houses before it. */
export const KANJI_SHOPS: Shop[] = [
  kanjiShop("dumplings", "三", "さん", "san", "three", "the dumpling stand", "一二三"),
  kanjiShop("mountain", "山", "やま", "yama", "mountain", "the mountain hut", "山川木"),
  kanjiShop("pottery", "土", "つち", "tsuchi", "earth", "the pottery", "水火土"),
  kanjiShop("moon", "月", "つき", "tsuki", "moon", "the moon-viewing house", "日月雨"),
  kanjiShop("photo", "人", "ひと", "hito", "person", "the photo studio", "人男女子"),
  kanjiShop("school", "学校", "がっこう", "gakkou", "school", "the old school", "学校生本"),
  kanjiShop("trains", "電車", "でんしゃ", "densha", "train", "the train shed", "電車気"),
  kanjiShop("bank", "円", "えん", "en", "yen", "the bank", "百千円金"),
  kanjiShop("castle", "東", "ひがし", "higashi", "east", "the castle", "東西南北"),
  kanjiShop("sevens", "七", "なな", "nana", "seven", "the noodle stand", "四五六七"),
  kanjiShop("tens", "十", "じゅう", "juu", "ten", "the counting school", "八九十"),
  kanjiShop("family", "友", "とも", "tomo", "friend", "the family home", "父母友"),
  kanjiShop("hours", "時", "とき", "toki", "time", "the clock tower keeper", "年時間分半"),
  kanjiShop("sizes", "高", "たか", "taka", "tall", "the watchtower", "大小高"),
  kanjiShop("middle", "中", "なか", "naka", "middle", "the inn", "上下中"),
  kanjiShop("sides", "前", "まえ", "mae", "front", "the signpost maker", "右左前後"),
  kanjiShop("words", "語", "ご", "go", "language", "the language teacher", "国語読書"),
];

export const STREETS: Record<StreetId, Shop[]> = {
  street: [...HIRAGANA_SHOPS, ...VOICED_HIRAGANA_SHOPS],
  katakana: [...KATAKANA_SHOPS, ...VOICED_KATAKANA_SHOPS],
  kanji: KANJI_SHOPS,
};
export const STREET_IDS = Object.keys(STREETS) as StreetId[];
export const ALL_SHOPS = STREET_IDS.flatMap((id) => STREETS[id]);

const HOMES = new Map(STREET_IDS.flatMap((street) => STREETS[street].map(({ id }) => [id, street] as const)));
/** The street a house stands on. */
export const streetOf = (house: ShopArtId): StreetId => HOMES.get(house)!;

/** The long mark ー belongs to no row: it is taught with the first word that has it. */
export const LONG_MARK = "ー";
