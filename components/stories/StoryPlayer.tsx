"use client";

import { useState, useSyncExternalStore } from "react";
import { Pause, Play, Repeat } from "lucide-react";
import { SoundLevels, VolumeKey } from "@/components/stories/SoundLevels";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/ui/Segmented";
import { SONG_KEY, type StorySong } from "@/lib/music";
import { clock, type Chapter } from "@/lib/stories/model";

const SONG = { [SONG_KEY]: "" };
const never = () => () => {};

/** The one player of a story: one key for the voice and the song, and what goes with them. It stays at the foot of the screen. */
export function StoryPlayer<Speed extends string>({
  song,
  seconds,
  chapters,
  line,
  lines,
  reading,
  repeating,
  active,
  onToggle,
  onRepeat,
  speeds,
  speed,
  onSpeed,
  slim = false,
}: {
  song: StorySong | null;
  seconds: number;
  chapters: Chapter[];
  /** The line that is being read, or would be read next. */
  line: number;
  lines: number;
  reading: boolean;
  repeating: boolean;
  /** Whether anything is being heard, so that the key stops it. */
  active: boolean;
  onToggle: () => void;
  onRepeat: () => void;
  speeds: { label: string; value: Speed }[];
  speed: Speed;
  onSpeed: (speed: Speed) => void;
  /** A word's card is open above: a phone has room for the first row only. */
  slim?: boolean;
}) {
  const [volume, setVolume] = useState(false);
  const at = useSyncExternalStore(song?.subscribe ?? never, () => song?.state().at ?? 0, () => 0);
  const failed = useSyncExternalStore(song?.subscribe ?? never, () => song?.state().failed ?? false, () => false);
  const part = chapters.findLast((chapter) => chapter.first <= line) ?? chapters[0];
  const idle = song ? "Play story and song" : "Play story";
  const title = active ? (reading || repeating ? (part.title ?? "Reading") : "Song playing") : idle;
  const share = song && (active || at > 0) ? at / seconds : line / lines;
  return (
    <section aria-label="Player" className="flex flex-col gap-2">
      {volume && <SoundLevels song={song !== null} />}
      <div className="px flex flex-wrap items-center gap-x-2 gap-y-2 bg-tint p-2.5 pb-5 md:flex-nowrap md:gap-x-3 lg:pb-2.5">
        <button
          type="button"
          {...SONG}
          aria-label={active ? "Pause" : idle}
          onClick={onToggle}
          className="flex size-14 shrink-0 cursor-pointer items-center justify-center px-key bg-start pb-1 text-on-start"
        >
          {active ? <Pause aria-hidden size={24} fill="currentColor" /> : <Play aria-hidden size={24} fill="currentColor" />}
        </button>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="truncate text-[16px] leading-tight font-black">{title}</p>
          <div aria-hidden className="relative h-2.5 overflow-hidden border-2 border-edge bg-sheet">
            <span className="absolute inset-y-0 left-0 bg-start" style={{ width: `${share * 100}%` }} />
            {song && chapters.slice(1).map((chapter) => <span key={chapter.index} className="absolute inset-y-0 w-px bg-edge" style={{ left: `${(chapter.at / seconds) * 100}%` }} />)}
          </div>
          <p className="flex justify-between gap-2 text-[13px] leading-tight text-muted tabular-nums">
            <span>{song ? `Part ${part.index + 1} of ${chapters.length}` : `Line ${line + 1} of ${lines}`}</span>
            {song && <span>{clock(at)} / {clock(seconds)}</span>}
          </p>
        </div>
        <VolumeKey open={volume} onToggle={() => setVolume((open) => !open)} className="md:order-last" />
        <span aria-hidden className="basis-full md:hidden" />
        <div className={slim ? "hidden md:contents" : "contents"}>
          {/* A story read in one take has the one speed it was read at. */}
          {speeds.length > 0 && <Segmented label="Voice speed" options={speeds} value={speed} onChange={onSpeed} />}
          <Button variant="second" className="min-h-11 flex-1 gap-1.5 px-2 py-1.5 text-[15px] whitespace-nowrap md:flex-none" onClick={onRepeat}>
            <Repeat aria-hidden size={16} />
            {repeating ? "Stop repeating" : "Repeat after me"}
          </Button>
        </div>
      </div>
      <p role="status" className={failed ? "px bg-sheet px-3 py-1 text-[15px] font-bold" : "sr-only"}>
        {failed && "The song did not load. You can still read the story."}
      </p>
    </section>
  );
}
