"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BOX, usePen } from "@/components/trace/usePen";
import { Button } from "@/components/ui/Button";
import type { Recogniser } from "@/lib/recognise/reader";
import { inkToPath, type Point } from "@/lib/strokes";

/** What it means or how it sounds, and the level of a kanji. */
export type Entry = [name: string, level?: string];

const SHOWN = 8;

// Kept while the app is open: coming back from a wrong match should not mean drawing it again.
let lastInk: Point[][] = [];
let reader: Promise<Recogniser> | null = null;

/** Loads the reader once. A failed try is forgotten, so that the next one starts afresh. */
function getReader() {
  reader ??= import("@/lib/recognise/reader")
    .then(({ loadAnyRecogniser }) => loadAnyRecogniser(SHOWN))
    .catch((error) => {
      reader = null;
      throw error;
    });
  return reader;
}

/** A blank square that names whatever kana or kanji is drawn in it. */
export function DrawLookup({ entries }: { entries: Record<string, Entry> }) {
  const [ink, setInk] = useState<Point[][]>(() => lastInk);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [matches, setMatches] = useState<string[]>([]);

  const load = useCallback(() => {
    getReader().then(
      () => setState("ready"),
      () => setState("failed"),
    );
  }, []);
  useEffect(load, [load]);

  useEffect(() => {
    lastInk = ink;
    if (state !== "ready" || ink.length === 0) return;
    let current = true;
    getReader()
      .then((ready) => ready.guess(ink))
      .then((guesses) => {
        // Another stroke may have been drawn since.
        if (current) setMatches(guesses.map(({ character }) => character).filter((character) => entries[character]));
      })
      .catch(() => current && setState("failed"));
    return () => {
      current = false;
    };
  }, [ink, state, entries]);

  const pen = usePen(true, (stroke) => {
    setInk((strokes) => [...strokes, stroke]);
    return false;
  });
  const empty = ink.length === 0;
  const shown = empty ? [] : matches;

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,380px)_minmax(0,1fr)] md:gap-10">
      <div className="mx-auto flex w-full max-w-[380px] flex-col gap-3 max-md:max-w-[min(100%,36svh)]">
        <div className="px">
          <svg
            viewBox={`0 0 ${BOX} ${BOX}`}
            role="img"
            aria-label="Drawing square"
            {...pen.handlers}
            className="block aspect-square w-full cursor-crosshair touch-none bg-sheet select-none"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M54.5 0V109M0 54.5H109" className="stroke-line" strokeWidth={0.6} strokeDasharray="3 3" />
            {[...ink, pen.live].map((stroke, i) => stroke.length > 0 && <path key={i} d={inkToPath(stroke)} className="stroke-ink" strokeWidth={4} />)}
          </svg>
        </div>
        <div className="mx-[3px] grid grid-cols-2 gap-3">
          <Button variant="second" small disabled={empty} onClick={() => setInk(ink.slice(0, -1))}>Undo</Button>
          <Button variant="second" small disabled={empty} onClick={() => setInk([])}>Clear</Button>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        {state === "failed" ? (
          <div role="alert" className="flex flex-col items-start gap-3">
            <p>The handwriting reader did not load. Check your connection and try again. Your drawing is still here.</p>
            <Button variant="second" small onClick={() => { setState("loading"); load(); }}>Try again</Button>
          </div>
        ) : (
          <p role="status" className="leading-snug">
            {state === "loading"
              ? "Getting the handwriting reader. The first time is a download of about 6 MB. You can start drawing."
              : shown.length > 0
                ? "Tap the one you drew. Closest match first."
                : "Draw one letter or kanji, as large as you can. Your drawing stays on this device."}
          </p>
        )}
        {state === "ready" && shown.length > 0 && (
          <ul aria-label="Matches" className="grid grid-cols-4 gap-x-2.5 gap-y-3">
            {shown.map((character) => {
              const [name, level] = entries[character];
              return (
                <li key={character} className="min-w-0">
                  <Link
                    href={level ? `/${level}/kanji/${character}` : `/kana/${character}`}
                    aria-label={`${character}, ${name}`}
                    className="px-key mx-[3px] flex h-16 items-center justify-center bg-sheet pb-1 font-kana text-[34px] font-semibold hover:bg-tint sm:h-24 sm:text-[52px]"
                  >
                    <span lang="ja">{character}</span>
                  </Link>
                  <span aria-hidden className="block truncate px-0.5 pt-1.5 text-center text-sm text-muted">{name}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
