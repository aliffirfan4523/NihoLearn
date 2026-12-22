"use client";

import { useSyncExternalStore } from "react";
import { findThing, PEOPLE, type PersonId } from "@/lib/street/people";

/** The job Tama is on and how often each thing was brought. Kept in this browser only, like the tutorial. */
export interface Job { who: PersonId; word: string; carrying: string | null }
export interface Jobs { done: Record<string, number>; now: Job | null }

const KEY = "niholearn-street-jobs";
const CHANGED = "niholearn:street-jobs";
const NONE: Jobs = { done: {}, now: null };

let raw: string | null = null;
let jobs = NONE;

/** Whatever is stored may be old or damaged, so only what still makes sense is kept. */
function parse(text: string | null): Jobs {
  try {
    const { done, now } = JSON.parse(text ?? "{}") as Partial<Jobs>;
    const real = now && PEOPLE.some((p) => p.id === now.who && p.wants.includes(now.word));
    return {
      done: Object.fromEntries(Object.entries(done ?? {}).filter(([word, times]) => findThing(word) && Number.isInteger(times))),
      now: real ? { who: now.who, word: now.word, carrying: now.carrying && findThing(now.carrying) ? now.carrying : null } : null,
    };
  } catch {
    return NONE;
  }
}

function read(): Jobs {
  let text = raw;
  try {
    text = localStorage.getItem(KEY) ?? raw;
  } catch {
    // Storage is off: the jobs last until the page is closed.
  }
  if (text !== raw) {
    raw = text;
    jobs = parse(text);
  }
  return jobs;
}

export function saveJobs(next: Jobs) {
  raw = JSON.stringify(next);
  jobs = next;
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    // As above.
  }
  window.dispatchEvent(new Event(CHANGED));
}

export const useJobs = (): Jobs =>
  useSyncExternalStore((heard) => {
    window.addEventListener(CHANGED, heard);
    window.addEventListener("storage", heard);
    return () => {
      window.removeEventListener(CHANGED, heard);
      window.removeEventListener("storage", heard);
    };
  }, read, () => NONE);
