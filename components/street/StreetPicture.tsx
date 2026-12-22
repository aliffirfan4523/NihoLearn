import { StreetTerrace } from "@/components/street/StreetTerrace";
import { buildStreet } from "@/lib/street/progress";
import { HIRAGANA_SHOPS } from "@/lib/street/shops";

/**
 * A stretch of finished street as an illustration, for pages that are not about progress.
 * `signs` are shop signs such as ["いえ", "かき"].
 */
export function StreetPicture({ signs, cat = false, width = signs.length * 27 + 24 }: { signs: string[]; cat?: boolean; width?: number }) {
  const shops = signs.flatMap((sign) => HIRAGANA_SHOPS.filter((shop) => shop.sign === sign));
  const everyLetter = shops.map((shop) => ({
    type: "hiragana",
    letters: shop.letters.map((character) => ({ character, written: true, strokes: null })),
  }));
  return (
    <div style={{ background: "linear-gradient(var(--scene-sky-2) 0 34%, var(--scene-sky-3) 34% 60%, var(--scene-sky-4) 60%)" }}>
      <StreetTerrace shops={buildStreet(everyLetter, shops).shops} width={width} at={HIRAGANA_SHOPS.indexOf(shops[0])} cat={cat} />
    </div>
  );
}
