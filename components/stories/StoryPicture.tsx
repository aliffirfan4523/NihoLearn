import { StreetPicture } from "@/components/street/StreetPicture";
import { HIRAGANA_SHOPS } from "@/lib/street/shops";

/** The shop this story lives in, with Tama outside and the next shop beside it. */
export function StoryPicture({ storyId, alone = false }: { storyId: string; alone?: boolean }) {
  const i = HIRAGANA_SHOPS.findIndex((shop) => shop.storyId === storyId);
  if (i < 0) return null;
  const signs = HIRAGANA_SHOPS.slice(i, i + (alone ? 1 : 2)).map((shop) => shop.sign);
  return <StreetPicture signs={signs} width={alone ? 66 : undefined} cat={!alone} />;
}
