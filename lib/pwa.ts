"use client";

import { useEffect, useSyncExternalStore } from "react";

/** Chrome, Edge and Samsung Internet hand over their install question to be asked later. */
type InstallPrompt = Event & { prompt: () => Promise<unknown>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

let prompt: InstallPrompt | null = null;
let installed = false;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((listener) => listener());

// Listening starts as soon as this file runs: the browser asks only once.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    prompt = event as InstallPrompt;
    changed();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    prompt = null;
    changed();
  });
}

export function isStandalone() {
  return matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
}

export function isApple() {
  // An iPad says it is a Mac, so also look for a touch screen.
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
}

export type InstallState = "installed" | "ask" | "apple" | "menu";

function installState(): InstallState {
  if (installed || isStandalone()) return "installed";
  if (prompt) return "ask";
  return isApple() ? "apple" : "menu";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function useInstall() {
  const state = useSyncExternalStore(subscribe, installState, () => null);
  async function install() {
    const asked = prompt;
    if (!asked) return;
    await asked.prompt();
    await asked.userChoice;
    prompt = null; // It can be used only once.
    changed();
  }
  return { state, install };
}

/** Pages worth having when there is no connection. */
const AHEAD = ["/", "/lesson"];

/** Asks the service worker to keep these pages and files for when there is no connection. */
export async function keepOffline(pages: string[], files: string[]) {
  // Never ready in development, where no worker is started.
  const registration = await navigator.serviceWorker?.ready;
  registration?.active?.postMessage({ type: "keep", pages, files });
}

/**
 * Starts the service worker, and once a visit saves today's pages for offline use.
 * Not in development, where it would serve old files.
 */
export function useServiceWorker(signedIn: boolean) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    let stopped = false;
    async function start() {
      await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
      const registration = await navigator.serviceWorker.ready;
      if (stopped || !signedIn || !navigator.onLine) return;
      if (!navigator.serviceWorker.controller) await new Promise((done) => setTimeout(done, 500));
      const files = performance.getEntriesByType("resource").map((entry) => entry.name).filter((name) => name.includes("/_next/static/"));
      void keepOffline(AHEAD, files);
    }
    // After the page has what it needs.
    const timer = setTimeout(() => void start().catch(() => {}), 3000);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [signedIn]);
}
