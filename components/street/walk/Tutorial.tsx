"use client";

import { useSyncExternalStore } from "react";

const KEY = "niholearn-street-tutorial";
const CHANGED = "niholearn:street-tutorial";

export type Lesson = "walk" | "jump" | "enter" | "look";
export const LESSONS: Lesson[] = ["walk", "jump", "enter", "look"];

const WORDS: Record<Lesson, { keys: string; touch: string; caps: string[] }> = {
  walk: { keys: "Walk with A and D, or with the arrow keys.", touch: "Push the stick left or right to walk.", caps: ["A", "D"] },
  jump: { keys: "Jump with W, the up arrow or the space bar. S drops down from a roof.", touch: "Press Jump.", caps: ["W", "S"] },
  enter: { keys: "Stand by a house and press Enter to go in.", touch: "Stand by a house and press Go in.", caps: ["Enter"] },
  look: { keys: "Walk up to a thing to learn its name. The door is on the left.", touch: "Walk up to a thing to learn its name. The door is on the left.", caps: [] },
};

let doneHere = false;
const isDone = () => {
  try {
    return doneHere || localStorage.getItem(KEY) === "done";
  } catch {
    return doneHere;
  }
};

/** Whether this browser has been through the tutorial. The server says yes, so it never flashes up. */
export function useTutorialDone() {
  return useSyncExternalStore((heard) => {
    window.addEventListener(CHANGED, heard);
    return () => window.removeEventListener(CHANGED, heard);
  }, isDone, () => true);
}

export function saveTutorial(done: boolean) {
  doneHere = done;
  try {
    if (done) localStorage.setItem(KEY, "done");
    else localStorage.removeItem(KEY);
  } catch {
    // Storage is off: it is remembered until the page is closed.
  }
  window.dispatchEvent(new Event(CHANGED));
}

/** One thing to try at a time. It moves on when the learner has done it. */
export function Tutorial({ lesson, touch }: { lesson: Lesson; touch: boolean }) {
  const { keys, touch: fingers, caps } = WORDS[lesson];
  const last = lesson === "look";
  return (
    <div data-tutorial className={`px absolute flex bg-sheet px-4 py-2.5 ${touch ? "walk-lesson top-4 left-5 w-44 flex-col items-start" : "walk-key-hint bottom-4 left-1/2 w-max max-w-[calc(100%-40px)] -translate-x-1/2 items-center gap-4"}`}>
      {!touch && caps.length > 0 && (
        <span aria-hidden className="flex gap-2">
          {caps.map((cap) => <kbd key={cap} className="px-key flex h-10 min-w-10 items-center justify-center bg-gold px-2 pb-1.5 font-sans text-[16px] font-black text-cocoa">{cap}</kbd>)}
        </span>
      )}
      <p role="status" className="text-[16px] leading-snug font-bold">
        <span className="block text-[13px] text-muted">How to play, {LESSONS.indexOf(lesson) + 1} of {LESSONS.length}</span>
        {touch ? fingers : keys}
      </p>
      <button type="button" onClick={() => saveTutorial(true)} className={`min-h-11 shrink-0 font-bold text-main underline underline-offset-4 ${touch ? "-mb-2 min-w-11 text-left" : "px-2"}`}>{last ? "Got it" : "Skip"}</button>
    </div>
  );
}
