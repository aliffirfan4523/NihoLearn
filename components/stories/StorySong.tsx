"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SoundLevels, VolumeKey } from "@/components/stories/SoundLevels";
import { SONG_KEY, storySong, type StorySong } from "@/lib/music";
import { useStore } from "@/lib/store";
import { clock, type Chapter, type Story } from "@/lib/stories/model";
import { cn } from "@/lib/utils";

const SONG = { [SONG_KEY]: "" };

/** The song of a story, for as long as the story is open. It starts by itself unless music is off. */
export function useStorySong(story: Story): StorySong | null {
  const [song] = useState(() => (story.song ? storySong(story.song.file, story.titleEnglish) : null));
  useEffect(() => {
    if (!song) return;
    // While the page is taking over from the server, `music` is still the default. The saved choice is in the store.
    if (useStore.getState().music) song.startAlone();
    return song.close;
  }, [song]);
  return song;
}

/** The cover of the song, with the key that plays it and how far along it is. Beside the story, `folded` leaves the cover's place to the word card, unless the screen has room for both. */
export function SongCard({ song, seconds, chapters, cover, folded = false }: { song: StorySong; seconds: number; chapters: Chapter[]; cover: ReactNode; folded?: boolean }) {
  const { playing, at, failed } = useSyncExternalStore(song.subscribe, song.state, song.state);
  const started = playing || at > 0;
  const now = chapters.findLast((chapter) => at >= chapter.at) ?? chapters[0];
  return (
    <section aria-label="Song" className="px flex bg-sheet lg:flex-col">
      <div className={cn("relative w-[43%] max-w-[200px] shrink-0 border-r-[3px] border-edge lg:aspect-square lg:w-auto lg:max-w-none lg:border-r-0 lg:border-b-[3px]", folded && "[@media(height<66rem)]:hidden")}>{cover}</div>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 p-3 lg:p-4">
        <p className="text-[17px] leading-snug font-bold">{started ? now.title : "This story has a song"}</p>
        <div>
          <div aria-hidden className="relative h-3 overflow-hidden border-2 border-edge bg-tint">
            <span className="absolute inset-y-0 left-0 bg-start" style={{ width: `${(at / seconds) * 100}%` }} />
            {chapters.slice(1).map((chapter) => (
              <span key={chapter.index} className="absolute inset-y-0 w-0.5 bg-edge" style={{ left: `${(chapter.at / seconds) * 100}%` }} />
            ))}
          </div>
          <p className="mt-1 flex flex-wrap justify-between gap-x-3 text-[14px] text-muted tabular-nums">
            <span>Part {now.index + 1} of {chapters.length}</span>
            <span>{clock(at)} / {clock(seconds)}</span>
          </p>
        </div>
        <Button {...SONG} small variant={playing ? "second" : "primary"} className="w-full gap-2" onClick={() => (playing ? song.pause() : song.play())}>
          {playing ? <Pause aria-hidden size={16} fill="currentColor" /> : <Play aria-hidden size={16} fill="currentColor" />}
          {playing ? "Pause" : failed ? "Try again" : started ? "Carry on" : "Play the song"}
        </Button>
        <p role="status" className={failed ? "text-[15px] font-bold" : "sr-only"}>{failed && "The song did not load. You can still read the story."}</p>
      </div>
    </section>
  );
}

/** The heading of one part of the story. It stays at the top while the part is read, so the song and the volume are always one tap away. */
export function PartHeading({ id, chapter, song }: { id: string; chapter: Chapter; song: StorySong }) {
  const { title, at, until } = chapter;
  const [volume, setVolume] = useState(false);
  const playing = useSyncExternalStore(song.subscribe, () => song.state().playing, () => false);
  /** Whether the song is in this part, or was left in it. */
  const here = useSyncExternalStore(
    song.subscribe,
    () => {
      const now = song.state();
      return now.at >= at && now.at < until && (now.playing || now.at > 0);
    },
    () => false,
  );
  return (
    <div className={cn("sticky top-[3px] z-[5] mb-[3px] px transition-colors", here ? "bg-gold text-cocoa" : "bg-tint text-ink")}>
    <div className="flex min-h-[62px] items-center gap-2 px-3 py-2">
      <button
        type="button"
        {...SONG}
        aria-label={playing ? "Pause the song" : here ? "Carry on with the song" : `Play the song from “${title}”`}
        onClick={() => (playing ? song.pause() : song.play(here ? undefined : at))}
        className={cn("flex size-11 shrink-0 items-center justify-center px-key pb-1", playing ? "bg-sheet text-ink" : "bg-main text-on-main")}
      >
        {playing ? <Pause aria-hidden size={18} fill="currentColor" /> : <Play aria-hidden size={18} fill="currentColor" />}
      </button>
      <h2 id={id} className="min-w-0 flex-1 text-[18px] leading-tight font-black text-balance">{title}</h2>
      {playing && !here ? (
        // The song is somewhere else: one tap brings it to the part being read.
        <Button {...SONG} small variant="second" aria-label={`${clock(at)}, play the song from “${title}”`} onClick={() => song.play(at)} className="mr-[3px] shrink-0 gap-1.5 tabular-nums">
          <Play aria-hidden size={12} fill="currentColor" />
          {clock(at)}
        </Button>
      ) : (
        <span className="text-[15px] font-bold tabular-nums">
          <span className="sr-only">{here ? "The song is here. It starts at " : "In the song at "}</span>
          {clock(at)}
        </span>
      )}
      <VolumeKey open={volume} onToggle={() => setVolume((open) => !open)} />
    </div>
      {volume && (
        <div className="px-3 pb-3">
          <SoundLevels song />
        </div>
      )}
    </div>
  );
}
