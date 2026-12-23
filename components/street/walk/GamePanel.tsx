"use client";

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { Pixels } from "@/components/street/Pixels";
import { Button } from "@/components/ui/Button";
import { Reward } from "@/components/street/walk/Reward";
import { personArt, type LookId } from "@/lib/street/people-art";
import type { Gain } from "@/lib/street/save";
import type { Picture } from "@/lib/street/scenery";

/** Takes the focus when it opens. Escape closes the panel, not the full screen around it. */
export function usePanel(close: () => void) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => panel.current?.focus({ preventScroll: true }), []);
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    close();
  };
  return { panel, onKeyDown };
}

/**
 * A short game, over the street or the room. It is not a <dialog>: the browser would draw that upright
 * on a phone whose picture is turned sideways.
 */
export function GamePanel({ look, title, turn, turns, aside, close, children }: { look: LookId | Picture; title: string; /** From 0. Past the last one there is no count. */ turn: number; turns: number; /** Beside the title. */ aside?: ReactNode; close: () => void; children: ReactNode }) {
  const { panel, onKeyDown } = usePanel(close);
  return (
    <div
      data-street-game
      className="walk-game @container absolute inset-0 z-10 flex items-center justify-center bg-black/35 p-2 select-text"
      onKeyDown={onKeyDown}
    >
      <div ref={panel} tabIndex={-1} role="group" aria-label={title} className="px flex max-h-full w-full max-w-[820px] flex-col gap-2 overflow-y-auto bg-paper px-3 pt-2 pb-3 outline-none @[900px]:gap-4 @[900px]:p-6">
        <div className="flex items-center gap-3">
          <Pixels picture={typeof look === "string" ? personArt(look) : look} className="-my-1 h-11 w-auto shrink-0 @[900px]:h-20" />
          <h2 className="min-w-0 flex-1 text-[17px] leading-tight font-black first-letter:uppercase @[900px]:text-[22px]">{title}</h2>
          {turn < turns && <p className="text-[15px] font-bold whitespace-nowrap">{turn + 1} of {turns}</p>}
          {aside}
          <button type="button" aria-label="Close" onClick={close} className="px-key flex size-10 shrink-0 items-center justify-center bg-sheet pb-1 text-[22px] leading-none font-black">{"\u00d7"}</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Side by side where there is room, as on a phone held sideways. */
export const PANEL_SIDES = "grid gap-3 @[560px]:grid-cols-[4fr_5fr] @[560px]:gap-5";

export function GameResult({ right, turns, missed, gain, href, thanked = false, again, more, close }: { /** They said thank you in a balloon already. */ thanked?: boolean; right: number; turns: number; /** Japanese, then English. */ missed: [string, string][]; gain?: Gain | null; /** The long version of the game. */ href?: string; again: () => void; /** Something else to talk about, when there is more than one thing. */ more?: () => void; close: () => void }) {
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => back.current?.focus(), []);
  return (
    <div className={PANEL_SIDES}>
      <div role="status">
        <p className="walk-sum font-sign text-[24px] leading-tight">{right} of {turns} right</p>
        {missed.length === 0 ? !thanked && <p className="text-[17px]"><span lang="ja" className="font-kana font-semibold">ありがとう！</span> Come again.</p> : (
          <ul className="mt-1 text-[16px] leading-snug">
            {missed.map(([japanese, english]) => <li key={japanese}><span lang="ja" className="font-kana font-semibold">{japanese}</span> {english}</li>)}
          </ul>
        )}
      </div>
      <div className="walk-end flex flex-col items-start gap-3">
      {gain && <Reward gain={gain} />}
      <div className="flex flex-wrap items-center gap-3">
        <Button ref={back} className="px-4" onClick={close}>Done</Button>
        {more && <Button variant="second" className="px-4" onClick={more}>Talk more</Button>}
        {(!more || missed.length > 0) && <Button variant="second" className="px-4" onClick={again}>Again</Button>}
        {href && !(more && missed.length > 0) && <Button variant="quiet" className="px-1" href={href}>The long game</Button>}
      </div>
      </div>
    </div>
  );
}
