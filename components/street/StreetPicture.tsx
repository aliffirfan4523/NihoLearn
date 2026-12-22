import { StreetScene } from "@/components/street/StreetScene";
import { buildStreet } from "@/lib/street/progress";
import { HIRAGANA_SHOPS } from "@/lib/street/shops";

/**
 * A stretch of finished street as an illustration, for pages that are not about progress.
 * `signs` are shop signs such as ["いえ", "かき"].
 */
export function StreetPicture({ signs, catAt, sun }: { signs: string[]; catAt?: number; sun?: boolean }) {
  const shops = signs.flatMap((sign) => HIRAGANA_SHOPS.filter((shop) => shop.sign === sign));
  const everyLetter = shops.map((shop) => ({
    type: "hiragana",
    letters: shop.letters.map((character) => ({ character, written: true, strokes: null })),
  }));
  return <StreetScene shops={buildStreet(everyLetter, shops).shops} catAt={catAt} sun={sun} />;
}
