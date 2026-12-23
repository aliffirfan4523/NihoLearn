import type { AreaId } from "@/lib/street/shops";

/** The train line, in the order of its stops. */
export interface Stop {
  id: AreaId;
  sign: string;
  romaji: string;
  /** On the station's map. */
  name: string;
  detail?: string;
}

export const STOPS: Stop[] = [
  { id: "street", sign: "ひらがな", romaji: "hiragana", name: "Your street" },
  { id: "town", sign: "まち", romaji: "machi", name: "The town", detail: "Shops and people" },
  { id: "katakana", sign: "カタカナ", romaji: "katakana", name: "Katakana street" },
  { id: "kanji", sign: "かんじ", romaji: "kanji", name: "Kanji town" },
  { id: "seaside", sign: "うみ", romaji: "umi", name: "The seaside", detail: "Beach, shrine and hot spring" },
];
export const stopOf = (id: AreaId) => STOPS.find((stop) => stop.id === id)!;

/** The address of each place. */
export const addressOf = (area: AreaId) => (area === "street" ? "/street" : `/street?at=${area}`);
export const areaOf = (at: string | null): AreaId => STOPS.find((stop) => stop.id === at)?.id ?? "street";
