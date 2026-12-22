"use client";

import { useSyncExternalStore } from "react";
import { cleanSave, START, type TownSave } from "@/lib/street/save";

/**
 * Money and friendship on this device, sent to the account after every change. Without a connection the browser's
 * copy goes on, and the newer of the two is used the next time.
 */
export interface TownStore {
  read: () => TownSave;
  update: (change: (save: TownSave) => TownSave) => void;
  subscribe: (heard: () => void) => () => void;
  /** Sends what the account does not have yet. */
  sync: () => void;
}

export const townKey = (owner: string) => `niholearn-town-${owner}`;

/** `owner` is null in a copy without accounts. */
export function makeTownStore(owner: string | null, account: TownSave | null): TownStore {
  const key = townKey(owner ?? "guest");
  const heard = new Set<() => void>();
  const stored = () => {
    try {
      return cleanSave(JSON.parse(localStorage.getItem(key) ?? "null"));
    } catch {
      return null;
    }
  };
  const here = stored();
  let save = [here, account].reduce<TownSave>((best, one) => (one && one.rev > best.rev ? one : best), START);
  let sent = account?.rev ?? 0;

  function keep(next: TownSave) {
    save = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Storage is off: the account still has it.
    }
    for (const tell of heard) tell();
  }
  async function sync() {
    if (!owner || save.rev <= sent) return;
    const { rev } = save;
    try {
      const answer = await fetch("/api/town", { method: "PUT", headers: { "Content-Type": "application/json" }, keepalive: true, body: JSON.stringify(save) });
      if (!answer.ok) return;
      sent = Math.max(sent, rev);
      const newer = cleanSave(((await answer.json()) as { data: unknown }).data);
      if (newer && newer.rev > save.rev) {
        sent = newer.rev;
        keep(newer);
      }
    } catch {
      // Offline: the next change sends everything.
    }
  }
  return {
    read: () => save,
    update(change) {
      const next = change(save);
      if (next === save) return;
      keep({ ...next, rev: save.rev + 1 });
      void sync();
    },
    subscribe(tell) {
      heard.add(tell);
      // Another tab of the same browser.
      const other = (event: StorageEvent) => {
        if (event.key !== key) return;
        const newer = stored();
        if (newer && newer.rev > save.rev) {
          save = newer;
          tell();
        }
      };
      window.addEventListener("storage", other);
      return () => {
        heard.delete(tell);
        window.removeEventListener("storage", other);
      };
    },
    sync: () => void sync(),
  };
}

const none = () => () => {};
export const useTown = (store: TownStore | null, account: TownSave | null): TownSave =>
  useSyncExternalStore(store?.subscribe ?? none, store?.read ?? (() => account ?? START), () => account ?? START);
