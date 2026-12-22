"use client";

import { useEffect, useEffectEvent, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

type Turning = ScreenOrientation & { lock?: (way: "landscape") => Promise<void> };

/** Asks for the whole screen, held sideways. iPhones allow neither, so PlayScreen also turns its own picture. */
export async function fillScreen() {
  try {
    await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    await (screen.orientation as Turning).lock?.("landscape");
  } catch {
    // Not allowed here: the street still covers the page.
  }
}

/** Covers the page. On a phone still held upright the picture is drawn sideways, so turning the phone is all it takes. */
export function PlayScreen({ close, children }: { close: () => void; children: ReactNode }) {
  const cover = useRef<HTMLDivElement>(null);
  const leave = useEffectEvent(close);

  useEffect(() => {
    // Nothing behind the street can be reached or scrolled while it is open.
    const behind = [...document.body.children].filter((e): e is HTMLElement => e instanceof HTMLElement && !e.contains(cover.current) && !e.inert);
    for (const element of behind) element.inert = true;
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    let wasFull = document.fullscreenElement !== null;
    const onFull = () => {
      // Swiping out of the full screen also ends the walk.
      if (wasFull && !document.fullscreenElement) leave();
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

  return createPortal(<div ref={cover} role="dialog" aria-modal aria-label="The street, full screen" className="walk-play">{children}</div>, document.body);
}
