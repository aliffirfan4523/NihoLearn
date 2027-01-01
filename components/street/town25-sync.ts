"use client";

import { cleanTown25, joinSaves, NEW_SAVE, same, type Kept, type Town25Save } from "@/lib/town25-save";

/**
 * The town keeps its save in this browser. This sends it to the account and brings in what other devices did.
 * The town itself knows nothing of the account.
 */
const SHARED = "niholearn-2.5d-save"; // the town's key before saves had owners, and still in a copy without accounts
export const saveKey = (owner: string) => `${SHARED}-${owner}`;
const baseKey = (owner: string) => `niholearn-town25-base-${owner}`;

function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") as T | null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is off: nothing to keep in step.
  }
}

/** Progress from before saves had owners goes to the first account that opens the town here. */
export function adopt(owner: string) {
  try {
    const old = localStorage.getItem(SHARED);
    if (old === null) return;
    if (localStorage.getItem(saveKey(owner)) === null) localStorage.setItem(saveKey(owner), old);
    localStorage.removeItem(SHARED);
  } catch {
    // Nothing kept, so nothing to move.
  }
}

async function ask(body?: string, signal?: AbortSignal): Promise<{ status: number; kept: Kept } | null> {
  const answer = await fetch("/api/town25", {
    signal,
    ...(body && { method: "PUT", headers: { "Content-Type": "application/json" }, body, keepalive: body.length < 60_000 }),
  });
  if (!answer.ok && answer.status !== 409) return null;
  const kept = ((await answer.json()) as { data: Kept }).data;
  return { status: answer.status, kept };
}

const here = (owner: string) => cleanTown25(read(saveKey(owner))) ?? NEW_SAVE;

/**
 * Brings this device and the account into step. True when this device's copy changed, so the town must read it again.
 * With `look` it asks the account first, even when nothing changed here.
 */
export async function syncTown(owner: string, look: boolean, signal?: AbortSignal): Promise<boolean> {
  const base = read<Kept>(baseKey(owner)) ?? { rev: 0, save: NEW_SAVE };
  const mine = here(owner);
  let account: Kept = base;
  if (look) {
    const got = await ask(undefined, signal);
    if (!got) return false;
    account = got.kept;
    // Stored once and gone now: the account's data was deleted, so this device starts again too.
    if (base.rev && !account.rev) {
      write(saveKey(owner), NEW_SAVE);
      write(baseKey(owner), account);
      return !same(mine, NEW_SAVE);
    }
  }
  // A few goes, in case another device is saving at the same moment.
  for (let go = 0; go < 3; go++) {
    const joined: Town25Save = joinSaves(base.save, mine, account.save);
    if (!same(joined, account.save)) {
      const sent = await ask(JSON.stringify({ owner, rev: account.rev, save: joined }), signal);
      if (!sent) return false;
      account = sent.kept;
      if (sent.status === 409) continue;
    }
    write(baseKey(owner), account);
    if (same(account.save, mine)) return false;
    // The town may have saved again while this was on its way.
    write(saveKey(owner), joinSaves(mine, here(owner), account.save));
    return true;
  }
  return false;
}
