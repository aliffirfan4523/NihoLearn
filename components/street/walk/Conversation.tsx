"use client";

import { createContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { usePanel } from "@/components/street/walk/GamePanel";
import { ListeningSwitch } from "@/components/street/walk/listening";
import { Tail } from "@/components/street/walk/Tail";
import { EVERYDAY_CHECKED_BY } from "@/lib/everyday/points";

/** Free pixels above the balloon, and from it to the head. */
const ABOVE = 9;
const TAIL = 16;

/** Where the reply box puts buttons of its own, beside the close button, so that they take no height. */
export const TalkTools = createContext<HTMLElement | null>(null);

/**
 * A talk as in old games: the words in a balloon over the head of whoever Tama stands by, the replies in a box at
 * the bottom. Stage says where the head is (--head-x, --head-y, --foot-y). The picture moves up or down by --lift, so
 * the balloon, the speaker and the box fit one above the other.
 */
export function Conversation({ title, turn, turns, aside, balloon, close, children }: {
  title: string;
  /** From 0. Past the last one there is no count. */
  turn: number;
  turns: number;
  /** Beside the name. */
  aside?: ReactNode;
  /** What they say now. */
  balloon?: ReactNode;
  close: () => void;
  children: ReactNode;
}) {
  const { panel, onKeyDown } = usePanel(close);
  const words = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const speaks = Boolean(balloon);
  const [tools, setTools] = useState<HTMLElement | null>(null);

  // The button that was pressed is often gone afterwards, and the keys should still work.
  useEffect(() => {
    if (document.activeElement === document.body) panel.current!.focus({ preventScroll: true });
  });

  useLayoutEffect(() => {
    const stage = panel.current!.closest<HTMLElement>(".walk")!;
    function fit() {
      const at = (name: string) => parseFloat(stage.style.getPropertyValue(name)) || 0;
      // On a low screen the name keeps to the side where the speaker is not.
      box.current!.dataset.name = at("--head-x") < stage.clientWidth / 2 ? "right" : "left";
      const height = words.current?.offsetHeight ?? 0;
      // Feet above the box if there is room, but the balloon comes first.
      const clear = Math.max(0, at("--foot-y") - box.current!.offsetTop + 6);
      const lift = Math.min(clear, at("--head-y") - (height ? height + ABOVE + TAIL : 0));
      stage.style.setProperty("--lift", `${Math.round(lift)}px`);
      words.current?.style.setProperty("--wide", `${words.current.offsetWidth}px`);
    }
    fit();
    const size = new ResizeObserver(fit);
    for (const element of [stage, box.current, words.current]) if (element) size.observe(element);
    return () => {
      size.disconnect();
      stage.style.removeProperty("--lift");
    };
  }, [panel, speaks]);

  return (
    <div ref={panel} data-street-game tabIndex={-1} role="group" aria-label={title} onKeyDown={onKeyDown} className="walk-game @container absolute inset-0 z-10 outline-none select-text">
      {speaks && (
        <>
          <div ref={words} data-balloon className="walk-balloon px absolute w-max max-w-[min(560px,calc(100%-22px))] bg-white px-3.5 pt-2 pb-2.5 text-cocoa">{balloon}</div>
          <Tail className="walk-balloon-tail text-white" />
        </>
      )}
      <div ref={box} className="walk-box absolute inset-x-[11px] bottom-[11px] mx-auto flex max-h-[72%] max-w-[1000px] flex-col">
        <div className="flex flex-wrap items-end justify-end gap-x-3 gap-y-1.5 pb-[3px]">
          <p className="walk-who px mr-auto flex items-baseline gap-3 bg-paper px-3 py-1 leading-tight font-black">
            <span className="text-[17px] first-letter:uppercase">{title}</span>
            {turn < turns && <span className="text-[15px] whitespace-nowrap">{turn + 1} of {turns}</span>}
          </p>
          {aside && <div className="walk-aside px bg-paper px-3 py-1">{aside}</div>}
          <div ref={setTools} className="contents" />
          <ListeningSwitch />
          <button type="button" aria-label="Close" onClick={close} className="px-key flex size-10 shrink-0 items-center justify-center bg-sheet pb-1 text-[22px] leading-none font-black">{"\u00d7"}</button>
        </div>
        <div className="walk-box-inside px min-h-0 overflow-y-auto bg-paper p-3">
          <TalkTools.Provider value={tools}>{children}</TalkTools.Provider>
          {speaks && !EVERYDAY_CHECKED_BY && <p className="walk-unchecked mt-2 text-[13px] leading-tight text-muted">Not checked by a fluent speaker yet.</p>}
        </div>
      </div>
    </div>
  );
}
