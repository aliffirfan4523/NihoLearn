"use client";

import { useEffect } from "react";
import { startTheme } from "@/lib/music";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Plays the theme while the street is open and music is on. */
export function ThemeMusic() {
  const music = useStore((store) => store.music);
  useEffect(() => {
    // While the page is taking over from the server, `music` is still the default. The saved choice is in the store.
    if (useStore.getState().music) return startTheme();
  }, [music]);
  return null;
}

/** Turns the music on and off without leaving the street. */
export function MusicSwitch() {
  const music = useStore((store) => store.music);
  const setPreference = useStore((store) => store.setPreference);
  return (
    <button
      type="button"
      aria-label="Music"
      aria-pressed={music}
      title={music ? "Music is on" : "Music is off"}
      onClick={() => setPreference({ music: !music })}
      className={cn("px-key flex size-11 shrink-0 items-center justify-center pb-1", music ? "bg-gold text-cocoa" : "bg-sheet text-ink")}
    >
      <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="size-5">
        <path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
        {!music && <path d="M3 3l18 18" />}
      </svg>
    </button>
  );
}
