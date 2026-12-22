"use client";

import { useEffect, type ReactNode } from "react";
import { Rays } from "@/components/practice/Stall";
import { BigTama } from "@/components/street/BigTama";

/** Before a game starts: what to choose, the best so far and the start button, with Tama ready to play. */
export function StartPanel({ children }: { children: ReactNode }) {
  // Start goes away with this panel. Without this, keyboard and screen reader users are sent back to the top of the page.
  useEffect(() => () => {
    requestAnimationFrame(() => {
      const game = document.querySelector<HTMLElement>("[data-play]");
      if (!game || document.activeElement !== document.body) return;
      game.tabIndex = -1;
      game.focus({ preventScroll: true });
    });
  }, []);

  return (
    <section className="px relative max-w-[640px] overflow-hidden bg-gold text-cocoa">
      <Rays x={24} y={22} />
      <div className="relative flex flex-col items-start justify-center gap-5 p-5 pb-32 max-sm:gap-3.5 max-sm:pt-4 sm:min-h-[208px] sm:p-8 sm:pr-56">{children}</div>
      <BigTama className="absolute right-1 -bottom-1 w-[148px] sm:w-[210px]" />
    </section>
  );
}
