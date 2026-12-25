"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";

/*
 * The town seen from above (2.5D), still a trial. Nobody sees it unless this device asked for it:
 * /street?town=new turns it on, /street?town=old or the button in the town turns it off.
 * The game is its own page, built from lib/town25, with its own money and bag kept on this device.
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

export function NewTown({ children, known }: { children: ReactNode; /** Letters already written from memory, for the town's house and fishing. */ known: string }) {
  const on = useSyncExternalStore(subscribe, chosen, () => false);

  useEffect(() => {
    const address = new URL(window.location.href);
    const asked = address.searchParams.get("town");
    if (asked !== "new" && asked !== "old") return;
    choose(asked === "new");
    address.searchParams.delete("town");
    window.history.replaceState(window.history.state, "", address);
  }, []);

  useEffect(() => {
    if (!on) return;
    const hear = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.data === "town25:leave") choose(false);
    };
    window.addEventListener("message", hear);
    return () => window.removeEventListener("message", hear);
  }, [on]);

  // The usual street is not drawn underneath, so only one of the two plays music.
  if (!on) return children;
  return <iframe title="The new town (trial)" src={`/town25/index.html?app#known=${encodeURIComponent(known)}`} allow="autoplay; fullscreen" className="fixed inset-0 z-[100] h-dvh w-full border-0" />;
}
