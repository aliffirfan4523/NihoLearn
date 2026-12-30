import { SongCover } from "@/components/stories/SongCover";
import { AheadLink } from "@/components/ui/AheadLink";
import { storiesWithSong } from "@/lib/stories/stories";

const SHOWN = ["the-long-way-home", "the-last-bus", "senko-hanabi"];

/** The way to the song stories from the Learn page, in one row: their covers and what they are. */
export function SongStoriesLink() {
  return (
    <AheadLink href="/stories/songs" className="hop px-key flex max-w-[640px] items-center gap-4 bg-sheet px-3 pt-2.5 pb-4">
      <span aria-hidden className="hop-up flex shrink-0 -space-x-5">
        {SHOWN.map((file) => (
          <span key={file} className="relative size-14 border-[3px] border-edge">
            <SongCover file={file} />
          </span>
        ))}
      </span>
      <span className="min-w-0 leading-snug">
        <span className="block text-[17px] font-black">Song stories</span>
        <span className="block text-[15px] text-muted">{storiesWithSong.length} longer stories that play with their own song</span>
      </span>
    </AheadLink>
  );
}
