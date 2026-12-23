"use client";

import type { ReactNode } from "react";
import { create } from "zustand";
import { Segmented } from "@/components/ui/Segmented";

const ALL = "All";

// Kept until the site is loaded again, so coming back from a story shows the same level.
const useLevel = create<{ level: string }>(() => ({ level: ALL }));

/** The shelves of stories, with keys to show only one JLPT level. */
export function StoryShelves({ shelves }: { shelves: { level: string; shelf: ReactNode }[] }) {
  const level = useLevel((state) => state.level);
  return (
    <div className="flex flex-col gap-10">
      <Segmented
        label="JLPT level"
        options={[ALL, ...shelves.map((s) => s.level)].map((value) => ({ label: value === ALL ? "All levels" : value, value }))}
        value={level}
        onChange={(next) => useLevel.setState({ level: next })}
      />
      {shelves.map((s) => (
        <div key={s.level} hidden={level !== ALL && level !== s.level}>
          {s.shelf}
        </div>
      ))}
    </div>
  );
}
