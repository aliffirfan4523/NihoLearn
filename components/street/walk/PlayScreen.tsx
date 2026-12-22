"use client";

import { useEffect, useEffectEvent, useRef, useSyncExternalStore, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

type Turning = ScreenOrientation & { lock?: (way: "landscape") => Promise<void> };

const SIDEWAYS = "(orientation: landscape) and (max-height: 480px) and (pointer: coarse)";

/** Whether this is a phone held sideways, where the page around the street would leave it a thin strip. */
export function useSideways() {
  return useSyncExternalStore((heard) => {
    const query = matchMedia(SIDEWAYS);
    query.addEventListener("change", heard);
    return () => query.removeEventListener("change", heard);
  }, () => matchMedia(SIDEWAYS).matches, () => false);
}

/** Asks for the whole screen, held sideways. iPhones allow neither, so PlayScreen also turns its own picture. */
export async function fillScreen({ lock }: { lock: boolean }) {
  try {
    await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    if (lock) await (screen.orientation as Turning).lock?.("landscape");
  } catch {
    // Not allowed here: the street still covers the page.
  }
}

/** Covers the page. On a phone still held upright the picture is drawn sideways, so turning the phone is all it takes. */
export function PlayScreen({ opened, close, children }: {
  /** The learner pressed Play. If not, it opened by itself because the phone is held sideways. */
  opened: boolean;
  close: () => void;
  children: ReactNode;
}) {
  const asked = useRef(opened);
  const cover = useRef<HTMLDivElement>(null);
  const leave = useEffectEvent(close);
  const leftFull = useEffectEvent(() => { if (opened) close(); });

  useEffect(() => {
    // Nothing behind the street can be reached or scrolled while it is open.
    const behind = [...document.body.children].filter((e): e is HTMLElement => e instanceof HTMLElement && !e.contains(cover.current) && !e.inert);
    for (const element of behind) element.inert = true;
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    let wasFull = document.fullscreenElement !== null;
    const onFull = () => {
      // Swiping out of the full screen also ends the walk.
      if (wasFull && !document.fullscreenElement) leftFull();
      wasFull = document.fullscreenElement !== null;
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") leave();
    };
    document.addEventListener("fullscreenchange", onFull);
    window.addEventListener("keydown", onKey);
    return () => {
      for (const element of behind) element.inert = false;
      document.documentElement.style.overflow = overflow;
      document.removeEventListener("fullscreenchange", onFull);
      window.removeEventListener("keydown", onKey);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    };
  }, []);

  // A browser hides its bars only after a touch, so the first one asks for it.
  const touched = (event: PointerEvent) => {
    if (asked.current || (event.target as Element).closest("[data-corner]")) return;
    asked.current = true;
    void fillScreen({ lock: false });
  };

  return createPortal(<div ref={cover} onPointerUp={touched} role="dialog" aria-modal aria-label="The street, full screen" className="walk-play">{children}</div>, document.body);
}
