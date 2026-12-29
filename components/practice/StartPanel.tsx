"use client";

import { useEffect, type ReactNode } from "react";
import { Rays } from "@/components/practice/Stall";
import { BigTama } from "@/components/street/BigTama";
import { cn } from "@/lib/utils";

/**
 * Before a game starts: a moving preview of how it plays, and beside it what to
 * choose, the best so far and the start button.
 */
export function StartPanel({ demo, best, choices, children }: {
  /** One of the scenes in components/practice/demos. */
  demo: ReactNode;
  /** The best so far, such as "16 found". */
  best?: string;
  /** What to pick before starting. */
  choices?: ReactNode;
  /** The start button. */
  children: ReactNode;
}) {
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
    <section className="start-panel px mx-[3px] grid bg-gold text-cocoa md:grid-cols-[1.4fr_1fr]">
      {/* On a phone the choices come first, so that Start stays on screen. */}
      <div className={cn("min-w-0 border-edge md:border-r-[3px]", choices ? "max-md:order-last max-md:border-t-[3px]" : "max-md:border-b-[3px]")}>{demo}</div>
      <div className="relative flex min-w-0 flex-col justify-center">
        <div aria-hidden className="absolute inset-0 overflow-hidden"><Rays x={20} y={20} /></div>
        <div className="relative flex flex-col items-start gap-4 p-5 max-md:gap-3 max-md:p-3.5 lg:p-6">
          {/* A phone has no room for Tama above a list of choices. */}
          <div className={cn("flex w-full items-end gap-3.5", choices && !best && "max-md:hidden")}>
            <BigTama className={cn("-mb-1 w-[56px] shrink-0 md:w-[104px]", choices && "max-md:hidden")} />
            <div className={cn("px bubble relative mb-1 min-w-0 flex-1 bg-sheet px-3.5 py-1.5 text-ink md:mb-2 md:py-2.5", choices && "max-md:before:hidden")}>
              {best ? (
                <p className="text-[15px] leading-snug">Your best: <strong className="text-lg leading-tight font-black md:block md:text-xl">{best}</strong></p>
              ) : (
                <p className="leading-snug"><span lang="ja" className="mr-2 font-kana text-xl font-semibold md:mr-0 md:block md:text-2xl">あそぼう！</span><span className="text-[15px]">Let&apos;s play.</span></p>
              )}
            </div>
          </div>
          {choices}
          {children}
        </div>
      </div>
    </section>
  );
}
