"use client";

import { useRef, type ReactNode } from "react";

/** A button on the street, and the panel with every house that it opens. */
export function HousesPanel({ children }: { children: ReactNode }) {
  const panel = useRef<HTMLDialogElement>(null);
  const close = () => panel.current?.close();
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => panel.current?.showModal()} className="px-key flex h-11 items-center bg-sheet px-3.5 pb-1 text-[16px] font-black text-ink">Houses</button>
      <dialog
        ref={panel}
        aria-labelledby="houses-title"
        className="px m-auto select-text max-h-[calc(100dvh-40px)] w-[calc(100%-32px)] max-w-[960px] overflow-y-auto overscroll-contain bg-paper text-ink backdrop:bg-black/50"
        onClick={(event) => {
          // On the backdrop, or on a link that leads out of the panel.
          if (event.target === event.currentTarget || (event.target as Element).closest("a")) close();
        }}
      >
        <div className="flex flex-col gap-6 px-4 pb-6 sm:px-7 sm:pb-8">
          <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between gap-4 bg-paper px-4 pt-4 pb-3 sm:-mx-7 sm:px-7">
            <h2 id="houses-title" className="font-sign text-[24px] leading-tight">All the houses</h2>
            <button type="button" aria-label="Close" onClick={close} className="px-key flex size-11 shrink-0 items-center justify-center bg-sheet pb-1 text-[22px] leading-none font-black">{"\u00d7"}</button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}
