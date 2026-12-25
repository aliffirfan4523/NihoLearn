"use client";

import type { ReactNode } from "react";
import { create } from "zustand";
import { LevelLine } from "@/components/ui/LevelLine";

const ALL = "All";

// Kept until the site is loaded again, so coming back from a story shows the same level.
const useLevel = create<{ level: string }>(() => ({ level: ALL }));

/** The shelves of stories, with keys to show only one JLPT level. */
export function StoryShelves({ shelves }: { shelves: { level: string; count: number; shelf: ReactNode }[] }) {
  const level = useLevel((state) => state.level);
  const total = shelves.reduce((sum, s) => sum + s.count, 0);
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-3">
        <LevelLine
          label="JLPT level"
          stops={[{ label: "All", name: "All levels", value: ALL }, ...shelves.map((s) => ({ label: s.level, value: s.level }))]}
          current={level}
          onChange={(next) => useLevel.setState({ level: next })}
        />
        <p role="status" className="text-[15px] text-muted">
          {level === ALL ? `${total} stories` : `${shelves.find((s) => s.level === level)?.count} ${level} stories`}
        </p>
      </div>
      {shelves.map((s) => (
        <div key={s.level} hidden={level !== ALL && level !== s.level}>
          {s.shelf}
        </div>
      ))}
    </div>
  );
}
