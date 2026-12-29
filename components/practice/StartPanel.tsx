"use client";

import { useEffect, type ReactNode } from "react";
import { Rays } from "@/components/practice/Stall";
import { BigTama } from "@/components/street/BigTama";
import { cn } from "@/lib/utils";

/**
 * Before a game starts: a finger playing it, and beside that what to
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
    // On a phone the panel is one column and its parts are laid out directly in it, so that Start can stick to the bottom.
    <section className="start-panel px mx-[3px] flex flex-col bg-gold text-cocoa md:grid md:grid-cols-[1.4fr_1fr]">
      <div className="min-w-0 border-edge max-md:border-b-[3px] md:border-r-[3px]">{demo}</div>
      <div className="relative flex min-w-0 flex-col justify-center max-md:contents">
        <div aria-hidden className="absolute inset-0 overflow-hidden max-md:hidden"><Rays x={20} y={20} /></div>
        <div className="relative flex flex-col gap-4 p-5 max-md:contents lg:p-6">
          <div className={cn("flex w-full items-end gap-3.5 max-md:px-3.5 max-md:pt-3", !best && "max-md:hidden")}>
            <BigTama className="-mb-1 w-[104px] shrink-0 max-md:hidden" />
            <div className="px bubble relative mb-2 min-w-0 flex-1 bg-sheet px-3.5 py-2.5 text-ink max-md:m-0 max-md:bg-transparent max-md:p-0 max-md:text-cocoa max-md:shadow-none max-md:before:hidden">
              {best ? (
                <p className="text-[15px] leading-snug">Your best: <strong className="text-lg leading-tight font-black md:block md:text-xl">{best}</strong></p>
              ) : (
                <p className="leading-snug"><span lang="ja" className="block font-kana text-2xl font-semibold">あそぼう！</span><span className="text-[15px]">Let&apos;s play.</span></p>
              )}
            </div>
          </div>
          {/* On a phone the choices follow Start, so that neither is cut off at the foot of the screen. */}
          {choices && <div className="flex flex-col items-start gap-3 max-md:order-last max-md:px-3.5 max-md:pb-3.5">{choices}</div>}
          <div className="flex flex-col max-md:sticky max-md:bottom-(--under-bar) max-md:z-20 max-md:bg-gold max-md:p-3.5">{children}</div>
        </div>
      </div>
    </section>
  );
}
