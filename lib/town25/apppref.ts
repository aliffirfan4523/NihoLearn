/** The app's settings that the town shares: the same ones as on the usual street (lib/store.ts). */
export interface AppPref { listening?: boolean; speaking?: "ask" | "on" | "off"; music?: boolean; showRomaji?: boolean }

const KEY = "niholearn-storage";

export function appPref(): AppPref {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}").state ?? {};
  } catch {
    return {};
  }
}

export function setAppPref(change: AppPref) {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (kept?.state) localStorage.setItem(KEY, JSON.stringify({ ...kept, state: { ...kept.state, ...change } }));
  } catch {
    // Storage is off: it holds until the page is closed.
  }
  // The app holds its own copy, so it is told too.
  if (window.parent !== window) window.parent.postMessage({ type: "town25:pref", change }, location.origin);
}
