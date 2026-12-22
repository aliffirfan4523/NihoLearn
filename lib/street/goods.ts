import type { LookId } from "@/lib/street/people-art";

/** What money buys in the town. Prices end in 0 and fit on the till's tray. */
export interface Good {
  id: string;
  word: string;
  romaji: string;
  /** With its article, as in "You bought a rice ball". */
  meaning: string;
  price: number;
  /** A gift can be given away, a meal is eaten at once and Tama puts on what she wears. */
  use: "gift" | "meal" | "wear";
}

const good = (id: string, word: string, romaji: string, meaning: string, price: number, use: Good["use"] = "gift"): Good => ({ id, word, romaji, meaning, price, use });

export const GOODS = {
  onigiri: good("onigiri", "おにぎり", "onigiri", "a rice ball", 130),
  tea: good("tea", "おちゃ", "ocha", "tea", 110),
  ice: good("ice", "アイス", "aisu", "ice cream", 160),
  apple: good("apple", "りんご", "ringo", "an apple", 100),
  fish: good("fish", "さかな", "sakana", "a fish", 380),
  sweets: good("sweets", "おかし", "okashi", "sweets", 220),
  ramen: good("ramen", "ラーメン", "raamen", "ramen", 700, "meal"),
  gyoza: good("gyoza", "ぎょうざ", "gyouza", "dumplings", 320, "meal"),
  rice: good("rice", "チャーハン", "chaahan", "fried rice", 650, "meal"),
  hat: good("hat", "ぼうし", "boushi", "a hat", 900, "wear"),
  scarf: good("scarf", "マフラー", "mafuraa", "a scarf", 500, "wear"),
  glasses: good("glasses", "めがね", "megane", "glasses", 600, "wear"),
} satisfies Record<string, Good>;

export type GoodId = keyof typeof GOODS;
export const isGood = (id: string): id is GoodId => Object.hasOwn(GOODS, id);
export const goodOf = (id: GoodId): Good => GOODS[id];
export const GIFTS = (Object.keys(GOODS) as GoodId[]).filter((id) => GOODS[id].use === "gift");
export const WEAR = (Object.keys(GOODS) as GoodId[]).filter((id) => GOODS[id].use === "wear");

/** What everyone likes best. */
export const LIKES: Record<LookId, GoodId> = {
  granny: "tea", chef: "fish", student: "ice", florist: "apple", postman: "onigiri", painter: "sweets",
  "host-house": "ice", "host-persimmon": "tea", "host-sushi": "tea", "host-clock": "apple", "host-butcher": "onigiri",
  "host-flower": "sweets", "host-riceCake": "tea", "host-bath": "ice", "host-bird": "apple", "host-book": "sweets",
  tourist: "onigiri", clerk: "tea", singer: "ice", runner: "apple", driver: "onigiri", monk: "tea", dancer: "sweets", carpenter: "onigiri", samurai: "fish",
  "host-wear": "apple", "host-cake": "tea", "host-iceCream": "sweets", "host-steak": "ice", "host-tennis": "apple",
  "host-coffee": "sweets", "host-phone": "ice", "host-tyre": "onigiri", "host-hotel": "tea", "host-tower": "sweets",
  "host-dumplings": "tea", "host-mountain": "onigiri", "host-pottery": "fish", "host-moon": "sweets", "host-photo": "apple",
  "host-school": "apple", "host-trains": "onigiri", "host-bank": "tea", "host-castle": "fish",
  stationWorker: "tea", tanaka: "onigiri", yui: "ice", ken: "sweets", sam: "fish", teacher: "apple",
  satou: "sweets", suzuki: "ice", mori: "sweets", cook: "fish", officer: "onigiri", tetsu: "ice", kuroda: "sweets",
};
