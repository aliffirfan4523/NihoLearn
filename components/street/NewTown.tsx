"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { adopt, saveKey, syncTown } from "./town25-sync";

/*
 * The town seen from above (2.5D), still a trial. Nobody sees it unless this device asked for it:
 * /street?town=new turns it on, /street?town=old or the button in the town turns it off.
 * The game is its own page, built from lib/town25, with its own money and bag, kept with the account.
 */
const KEY = "niholearn-new-town";
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const chosen = () => {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
};
function choose(on: boolean) {
  try {
    if (on) localStorage.setItem(KEY, "on");
    else localStorage.removeItem(KEY);
  } catch {
    // A browser that keeps nothing stays on the usual street.
  }
  listeners.forEach((listener) => listener());
}

export function NewTown({ children, owner, known, kanji }: { children: ReactNode; owner: string; /** Kana and kanji already written from memory, so the town does not teach them again. */ known: string; kanji: string }) {
  const on = useSyncExternalStore(subscribe, chosen, () => false);

  useEffect(() => {
    const address = new URL(window.location.href);
    const asked = address.searchParams.get("town");
    if (asked !== "new" && asked !== "old") return;
    choose(asked === "new");
    address.searchParams.delete("town");
    window.history.replaceState(window.history.state, "", address);
  }, []);

  // The usual street is not drawn underneath, so only one of the two plays music.
  return on ? <Town owner={owner} known={known} kanji={kanji} /> : children;
}

/** The longest the town waits for the account before opening with what this device has. */
const WAIT = 4000;

function Town({ owner, known, kanji }: { owner: string; known: string; kanji: string }) {
  /** 0 while the account is being read. It goes up when another device's progress arrives, and the town opens afresh. */
  const [opening, setOpening] = useState(0);

  useEffect(() => {
    let gone = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // One at a time, so that two saves never start from the same copy.
    let queue = Promise.resolve();
    const sync = (look: boolean, signal?: AbortSignal) => {
      queue = queue.then(async () => {
        // Without a connection the town goes on, and the next save sends everything.
        const changed = await syncTown(owner, look, signal).catch(() => false);
        if (changed && !gone) setOpening((n) => n + 1);
      });
      return queue;
    };
    adopt(owner);
    void sync(true, AbortSignal.timeout(WAIT)).then(() => !gone && setOpening((n) => n || 1));

    const soon = (event: StorageEvent) => {
      if (event.key !== saveKey(owner)) return;
      clearTimeout(timer);
      timer = setTimeout(() => void sync(false), 1500);
    };
    // Coming back to the page may find that another device has been playing.
    const back = () => {
      clearTimeout(timer);
      void sync(!document.hidden);
    };
    const leave = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.data === "town25:leave") choose(false);
    };
    window.addEventListener("storage", soon);
    window.addEventListener("online", back);
    document.addEventListener("visibilitychange", back);
    window.addEventListener("message", leave);
    return () => {
      gone = true;
      clearTimeout(timer);
      void sync(false);
      window.removeEventListener("storage", soon);
      window.removeEventListener("online", back);
      document.removeEventListener("visibilitychange", back);
      window.removeEventListener("message", leave);
    };
  }, [owner]);

  const frame = "fixed inset-0 z-[100] h-dvh w-full border-0";
  if (!opening) return <div className={`${frame} grid place-items-center bg-paper text-ink`}>よみこみ ちゅう… Loading</div>;
  return <iframe key={opening} title="The new town (trial)" src={`/town25/index.html?app#known=${encodeURIComponent(known)}&owner=${encodeURIComponent(owner)}&kanji=${encodeURIComponent(kanji)}`} allow="autoplay; fullscreen" className={frame} />;
}
