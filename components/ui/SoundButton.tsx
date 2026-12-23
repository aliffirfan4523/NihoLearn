"use client";

import { playJapaneseAudio } from "@/lib/audio";
import type { Speaker } from "@/lib/voices/cast";
import { cn } from "@/lib/utils";

/** Plays a word or letter. `label` names what is played, such as "Play か". `word` is the word that `text` is the reading of. */
export function SoundButton({ text, label = `Play ${text}`, small = false, speaker, word }: { text: string; label?: string; small?: boolean; speaker?: Speaker; word?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => playJapaneseAudio(text, { speaker, word })}
      className={cn(
        "flex shrink-0 items-center justify-center px-key bg-gold pb-1 text-cocoa",
        small ? "size-11" : "size-14",
      )}
    >
      <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" className={small ? "size-5" : "size-[26px]"}>
        <path d="M4 9v6h4l5 4V5L8 9zM16 9c1.5 2 1.5 4 0 6" />
      </svg>
    </button>
  );
}
