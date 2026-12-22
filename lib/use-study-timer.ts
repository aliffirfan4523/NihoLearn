"use client";

import { useCallback, useEffect, useRef } from "react";

// A tab left open is not studying: a gap between two actions counts for at most this long.
const LONGEST_PAUSE = 60_000;

/** Returns a function giving the whole minutes of real activity since it was last called. */
export function useStudyTimer() {
  const active = useRef(0);
  const lastAction = useRef<number | null>(null);

  const record = useCallback(() => {
    const now = Date.now();
    if (lastAction.current !== null) {
      active.current += Math.min(now - lastAction.current, LONGEST_PAUSE);
    }
    lastAction.current = now;
  }, []);

  useEffect(() => {
    record();
    window.addEventListener("pointerdown", record);
    window.addEventListener("keydown", record);
    return () => {
      window.removeEventListener("pointerdown", record);
      window.removeEventListener("keydown", record);
    };
  }, [record]);

  return useCallback(() => {
    record();
    const minutes = Math.max(1, Math.round(active.current / 60_000));
    active.current = 0;
    return minutes;
  }, [record]);
}
