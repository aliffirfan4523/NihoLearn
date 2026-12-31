"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Strictness } from "@/lib/strokes";
import type { VoiceChoice } from "@/lib/voices/cast";

/** "auto" follows the device. */
export type Appearance = "auto" | "day" | "night";

/** "auto" follows the device. "on" moves even where the device asks for less, because the learner chose it here. */
export type Movement = "auto" | "on" | "off";

interface Preferences {
  appearance: Appearance;
  movement: Movement;
  /** How closely the shape of a stroke must match. Order and direction always count. */
  strokeChecking: Strictness;
  /** Writing: strokes may come in any order and either way. */
  anyOrder: boolean;
  /** Romaji beside kana, on elements marked with data-romaji. */
  showRomaji: boolean;
  /** Who reads letters, words and sentences. The people on the street keep their own voices. */
  voice: VoiceChoice;
  /** What people on the street say is heard first and read afterwards. */
  listening: boolean;
  /** The theme song on the street. */
  music: boolean;
  /** How loud a story is read, and how loud its song is, from 0 to 1. */
  voiceVolume: number;
  songVolume: number;
  /** Saying replies out loud. "ask" tells the learner where their voice goes before the microphone first turns on. */
  speaking: "ask" | "on" | "off";
  /** What is written under each word of a story. Unset, it follows the romaji setting. */
  storyGloss: "romaji" | "meaning" | "off" | null;
}

interface AppStore extends Preferences {
  setPreference: (change: Partial<Preferences>) => void;
}

// Kept on this device. app/layout.tsx reads the same saved value before the first paint, to avoid a white flash at night
// and a moment of movement for someone who wants none.
export const useStore = create<AppStore>()(
  persist(
    (set) => ({
      appearance: "auto",
      movement: "auto",
      strokeChecking: "relaxed",
      anyOrder: false,
      showRomaji: true,
      voice: "sora",
      listening: false,
      music: true,
      voiceVolume: 1,
      songVolume: 0.7,
      speaking: "ask",
      storyGloss: null,
      setPreference: (change) => set(change),
    }),
    {
      name: "niholearn-storage",
      version: 1,
      // Version 0 stored only a dark mode switch.
      migrate: (old, version) => {
        const saved = old as { darkMode?: boolean };
        return version === 0 ? { appearance: saved.darkMode ? "night" : "auto" } : old;
      },
      partialize: ({ appearance, movement, strokeChecking, anyOrder, showRomaji, voice, listening, music, voiceVolume, songVolume, speaking, storyGloss }) => ({ appearance, movement, strokeChecking, anyOrder, showRomaji, voice, listening, music, voiceVolume, songVolume, speaking, storyGloss }),
    },
  ),
);
