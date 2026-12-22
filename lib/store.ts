"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/** "auto" follows the device. */
export type Appearance = "auto" | "day" | "night";

interface AppStore {
  appearance: Appearance;
  setAppearance: (appearance: Appearance) => void;
}

// app/layout.tsx reads the same saved value before the first paint, to avoid a white flash at night.
export const useStore = create<AppStore>()(
  persist(
    (set) => ({
      appearance: "auto",
      setAppearance: (appearance) => set({ appearance }),
    }),
    {
      name: "niholearn-storage",
      version: 1,
      // Version 0 stored only a dark mode switch.
      migrate: (old, version) => {
        const saved = old as { darkMode?: boolean; appearance?: Appearance };
        return version === 0 ? { appearance: saved.darkMode ? "night" : "auto" } : { appearance: saved.appearance };
      },
      partialize: ({ appearance }) => ({ appearance }),
    },
  ),
);
