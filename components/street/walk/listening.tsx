"use client";

import { useCallback, useState } from "react";
import { playJapaneseAudio } from "@/lib/audio";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { Speaker } from "@/lib/voices/cast";

/**
 * Listening mode for one thing that someone says: whether its words are kept back. They come out once the learner has
 * answered (`answered`) or asks for them, and when no sound can be played.
 */
export function useUnseen(answered: boolean) {
  const listening = useStore((store) => store.listening);
  const [shown, setShown] = useState(false);
  const show = useCallback(() => setShown(true), []);
  return { hidden: listening && !answered && !shown, show, noSound: show };
}

/** Where the words would be. */
export function Unseen({ who, text, show, noSound }: { who: Speaker; text: string; show: () => void; /** Called if the slow reading cannot be played. */ noSound?: () => void }) {
  const small = "min-h-11 text-[16px] font-bold underline underline-offset-4";
  return (
    <div className="walk-unseen flex min-w-0 flex-wrap items-center gap-x-4">
      <span className="sr-only">Listen. The words are hidden.</span>
      <button type="button" onClick={() => playJapaneseAudio(text, { speaker: who, rate: 0.7, onError: noSound ?? show })} className={small}>Slowly</button>
      <button type="button" onClick={show} className={small}>Show the words</button>
    </div>
  );
}

/** Turns listening mode on and off in the middle of a talk. */
export function ListeningSwitch() {
  const listening = useStore((store) => store.listening);
  const setPreference = useStore((store) => store.setPreference);
  return (
    <button
      type="button"
      aria-label="Listening mode"
      aria-pressed={listening}
      title={listening ? "Listening mode is on" : "Listening mode is off"}
      onClick={() => setPreference({ listening: !listening })}
      className={cn("px-key flex size-10 shrink-0 items-center justify-center pb-1", listening ? "bg-gold text-cocoa" : "bg-sheet")}
    >
      <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="size-5">
        <path d="M6 9a6 6 0 0 1 12 0c0 3-3 4-3.5 6.5S12 20 10 20s-3-1.5-3-3M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-2 2-2 3.500" />
      </svg>
    </button>
  );
}
