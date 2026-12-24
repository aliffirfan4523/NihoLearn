import { kanaPaths } from "@/lib/strokes";
import type { ShopArtId } from "@/lib/street/pixels";
import type { ShopProgress, StreetProgress } from "@/lib/street/progress";
import { shopStatus } from "@/lib/street/progress";
import { lettersIn, ROOM_THINGS } from "@/lib/street/rooms";
import { streetOf, type StreetId } from "@/lib/street/shops";

/** What the walking street needs to know about one house. */
export interface WalkHouse {
  id: ShopArtId;
  street: StreetId;
  sign: string;
  /** How a sign in kanji is read. */
  reading?: string;
  romaji: string;
  meaning: string;
  place: string;
  open: boolean;
  status: string;
  lessonHref: string;
  /** Only once the house is open. */
  storyHref: string | null;
  letters: { character: string; written: boolean; skipped: boolean; paths: string[] }[];
  /** Words in this room whose letters have all been written from memory. */
  known: string[];
}

/** Where the next letter of a house is learned. */
export function lessonOf({ shop, missing }: ShopProgress): string {
  switch (streetOf(shop.id)) {
    case "kanji":
      return missing.length > 0 ? `/practice/kanji?write=${missing[0]}` : "/practice/kanji";
    case "katakana":
      return `/lesson?row=${shop.row}&script=katakana`;
    default:
      return `/lesson?row=${shop.row}`;
  }
}

export function toHouses({ shops }: StreetProgress): WalkHouse[] {
  const written = new Set(shops.flatMap(({ shop, missing }) => shop.letters.filter((l) => !missing.includes(l))));
  return shops.map((progress) => {
    const { shop, open } = progress;
    return {
      id: shop.id,
      street: streetOf(shop.id),
      reading: shop.reading,
      sign: shop.sign,
      romaji: shop.romaji,
      meaning: shop.meaning,
      place: shop.place,
      open,
      status: shopStatus(progress),
      lessonHref: lessonOf(progress),
      storyHref: open && shop.storyId ? `/stories/${shop.storyId}` : null,
      letters: shop.letters.map((character) => ({ character, written: written.has(character), skipped: progress.skipped.includes(character), paths: progress.models?.[character] ?? kanaPaths[character] ?? [] })),
      known: ROOM_THINGS[shop.id].filter(({ word }) => lettersIn(word).every((l) => written.has(l))).map(({ word }) => word),
    };
  });
}
