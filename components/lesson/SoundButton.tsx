"use client";

import { playJapaneseAudio } from "@/lib/audio";

export function SoundButton({ text }: { text: string }) {
  return (
    <button
      type="button"
      aria-label="Play the sound"
      onClick={() => playJapaneseAudio(text)}
      className="inline-flex size-14 shrink-0 items-center justify-center rounded-full border-[1.5px] border-main text-main hover:bg-tint"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M4 9v6h4l5 4V5L8 9zM17 8.5a5 5 0 010 7" />
      </svg>
    </button>
  );
}
