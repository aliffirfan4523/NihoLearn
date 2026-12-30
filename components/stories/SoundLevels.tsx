"use client";

import { Volume2 } from "lucide-react";
import { changeVoiceVolume } from "@/lib/audio";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Opens and closes the volume of a story. */
export function VolumeKey({ open, onToggle, className }: { open: boolean; onToggle: () => void; className?: string }) {
  return (
    <button
      type="button"
      aria-label="Volume"
      aria-expanded={open}
      title="Volume"
      onClick={onToggle}
      className={cn("flex size-11 shrink-0 cursor-pointer items-center justify-center px-key pb-1", open ? "bg-cocoa text-on-cocoa" : "bg-sheet text-ink", className)}
    >
      <Volume2 aria-hidden size={20} />
    </button>
  );
}

/** How loud the story is read, and how loud its song is where it has one. Kept on this device. */
export function SoundLevels({ song = false }: { song?: boolean }) {
  const voice = useStore((s) => s.voiceVolume);
  const music = useStore((s) => s.songVolume);
  const setPreference = useStore((s) => s.setPreference);
  return (
    <div role="group" aria-label="Volume" className="px bg-sheet px-4 py-1 text-ink">
      <Level
        name="Voice"
        value={voice}
        onChange={(voiceVolume) => {
          setPreference({ voiceVolume });
          changeVoiceVolume(voiceVolume);
        }}
      />
      {song && <Level name="Song" value={music} onChange={(songVolume) => setPreference({ songVolume })} />}
    </div>
  );
}

function Level({ name, value, onChange }: { name: string; value: number; onChange: (value: number) => void }) {
  const percent = Math.round(value * 100);
  return (
    <label className="flex items-center gap-3 text-[15px] font-bold">
      <span className="w-12">{name}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={percent}
        aria-label={`${name} volume`}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
        className="h-11 min-w-0 flex-1 cursor-pointer accent-main"
      />
      <span className="w-11 text-right tabular-nums">{percent}%</span>
    </label>
  );
}
