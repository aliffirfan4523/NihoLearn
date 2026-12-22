"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { stopJapaneseAudio } from "@/lib/audio";

/** Plays one listening question. In a test it stops working after the allowed number of plays. */
export function Recording({ id, plays }: { id: string; plays?: number }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [state, setState] = useState<"ready" | "playing" | "failed">("ready");
  const [played, setPlayed] = useState(() => readPlayed(id, plays));
  const left = plays === undefined ? Infinity : plays - played;

  useEffect(() => {
    const element = audio.current;
    return () => element?.pause();
  }, []);

  async function play() {
    stopJapaneseAudio();
    setState("playing");
    try {
      await audio.current!.play();
      // A play counts once sound has started, so a failed load costs nothing.
      if (plays !== undefined) {
        const next = played + 1;
        window.sessionStorage.setItem(`exam-plays:${id}`, String(next));
        setPlayed(next);
      }
    } catch {
      setState("failed");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <audio ref={audio} src={`/exam/${id}.mp3`} preload="auto" onEnded={() => setState("ready")} />
      <Button variant="second" disabled={state === "playing" || left <= 0} onClick={play} className="playing:min-h-11 playing:py-2">
        {state === "playing" ? "Playing" : played > 0 || plays === undefined ? "Play" : "Play the recording"}
      </Button>
      <p role="status" className="text-muted">
        {state === "failed" ? "The sound did not play. Check your connection and try again." : plays !== undefined && (left > 0 ? `You can play it ${left === 1 ? "once" : `${left} times`}.` : state !== "playing" && "No plays left.")}
      </p>
    </div>
  );
}

function readPlayed(id: string, plays?: number) {
  if (plays === undefined || typeof window === "undefined") return 0;
  return Number(window.sessionStorage.getItem(`exam-plays:${id}`)) || 0;
}

/** Forgets the plays of an earlier test. */
export function resetPlays() {
  for (const key of Object.keys(window.sessionStorage)) if (key.startsWith("exam-plays:")) window.sessionStorage.removeItem(key);
}
