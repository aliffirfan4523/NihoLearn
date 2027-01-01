import { SongCover } from "@/components/stories/SongCover";
import { Prop } from "@/components/street/Pixels";
import { StreetPicture } from "@/components/street/StreetPicture";
import { GROUND, StreetTerrace } from "@/components/street/StreetTerrace";
import { STORY_COVERS } from "@/lib/stories/covers";
import type { Story } from "@/lib/stories/model";
import { HIRAGANA_SHOPS } from "@/lib/street/shops";

const ALONE = 66;
const WIDE = 78;

/** The shop this story lives in, with Tama outside and the next shop beside it. Other stories have a scene of their own, or the cover of their song. */
export function StoryPicture({ story: { id: storyId, song }, alone = false }: { story: Pick<Story, "id" | "song">; alone?: boolean }) {
  if (song) return <SongCover file={song.file} titled={!alone} />;
  const cover = STORY_COVERS[storyId];
  if (cover) {
    const width = alone ? ALONE : WIDE;
    return (
      <div style={{ background: "linear-gradient(var(--scene-sky-2) 0 34%, var(--scene-sky-3) 34% 60%, var(--scene-sky-4) 60%)" }}>
        <StreetTerrace shops={[]} width={width} at={Object.keys(STORY_COVERS).indexOf(storyId)} label={cover.label}>
          {cover.pieces.map(({ art, x, scale, up = 0 }, i) => (
            <Prop key={i} picture={art} x={width / 2 + x} foot={GROUND - up} scale={scale} />
          ))}
        </StreetTerrace>
      </div>
    );
  }
  const i = HIRAGANA_SHOPS.findIndex((shop) => shop.storyId === storyId);
  if (i < 0) return null;
  const signs = HIRAGANA_SHOPS.slice(i, i + (alone ? 1 : 2)).map((shop) => shop.sign);
  return <StreetPicture signs={signs} width={alone ? ALONE : undefined} cat={!alone} />;
}
