"use client";

import type { ReactNode } from "react";
import { create } from "zustand";
import { Button } from "@/components/ui/Button";
import { LevelLine } from "@/components/ui/LevelLine";

const ALL = "All";

// Kept until the site is loaded again, so coming back from a story shows the same level and the same open shelves.
const useLevel = create<{ level: string; open: string[] }>(() => ({ level: ALL, open: [] }));

/**
 * The shelves of stories, with keys to show only one JLPT level. With every level on the page,
 * each shelf shows only a few until asked, so the page stays short.
 */
export function StoryShelves({ shelves }: { shelves: { level: string; count: number; /** Stories a shut shelf leaves out. */ more: number; shelf: ReactNode }[] }) {
  const level = useLevel((state) => state.level);
  const open = useLevel((state) => state.open);
  const total = shelves.reduce((sum, s) => sum + s.count, 0);
  return (
    <div className="flex flex-col gap-8">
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
      {shelves.map((s) => {
        const shut = level === ALL && !open.includes(s.level);
        return (
          <div key={s.level} hidden={level !== ALL && level !== s.level} data-shut={shut || undefined} className="group/shelf flex flex-col items-start gap-3 *:first:self-stretch">
            {s.shelf}
            {level === ALL && s.more > 0 && (
              <Button variant="second" aria-expanded={!shut} onClick={() => useLevel.setState({ open: shut ? [...open, s.level] : open.filter((other) => other !== s.level) })}>
                {shut ? `Show all ${s.count} ${s.level} stories` : `Show fewer ${s.level} stories`}
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}
