import { kanaPaths } from "@/lib/strokes";
import type { ShopArtId } from "@/lib/street/pixels";
import type { StreetProgress } from "@/lib/street/progress";
import { shopStatus } from "@/lib/street/progress";
import { ROOM_THINGS } from "@/lib/street/rooms";

/** What the walking street needs to know about one house. */
export interface WalkHouse {
  id: ShopArtId;
  sign: string;
  romaji: string;
  meaning: string;
  place: string;
  open: boolean;
  status: string;
  lessonHref: string;
  /** Only once the house is open. */
  storyHref: string | null;
  letters: { character: string; written: boolean; paths: string[] }[];
  /** Words in this room whose letters have all been written from memory. */
  known: string[];
}

export function toHouses({ shops }: StreetProgress): WalkHouse[] {
  const written = new Set(shops.flatMap(({ shop, missing }) => shop.letters.filter((l) => !missing.includes(l))));
  return shops.map((progress) => {
    const { shop, open } = progress;
    return {
      id: shop.id,
      sign: shop.sign,
      romaji: shop.romaji,
      meaning: shop.meaning,
      place: shop.place,
      open,
      status: shopStatus(progress),
      lessonHref: `/lesson?row=${shop.row}`,
      storyHref: open && shop.storyId ? `/stories/${shop.storyId}` : null,
      letters: shop.letters.map((character) => ({ character, written: written.has(character), paths: kanaPaths[character] ?? [] })),
      known: ROOM_THINGS[shop.id].filter(({ word }) => [...word].every((l) => written.has(l))).map(({ word }) => word),
    };
  });
}
