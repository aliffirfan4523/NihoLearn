"use client";

import { useRef, useState, type ReactNode } from "react";
import { Ja } from "@/components/path/Ja";
import { TamaAsks, Verdict } from "@/components/street/TamaAsks";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { RedCircle } from "@/components/ui/Marks";
import { SoundButton } from "@/components/ui/SoundButton";
import { isRightOrder } from "@/lib/practice/grammar";
import type { OrderStep } from "@/lib/practice/steps";

const TILE = "min-h-13 px-key px-4 pt-2 pb-3 font-kana text-xl font-semibold playing:px-3 playing:text-lg";

/** Put the tiles in order. Any order that is right in Japanese is accepted. */
export function OrderQuestion({ step, onDone, next }: { step: OrderStep; onDone: (correct: boolean) => void; next: ReactNode }) {
  const [placed, setPlaced] = useState<number[]>([]);
  const [correct, setCorrect] = useState<boolean | null>(null);
  const usual = step.groups.flat().join("");
  const mine = placed.map((i) => step.tiles[i]);

  // A tapped tile moves to the other box. Keep the keyboard among the tiles, then on Check.
  const box = useRef<HTMLElement>(null);
  function move(next: number[]) {
    setPlaced(next);
    requestAnimationFrame(() => {
      if (document.activeElement !== document.body) return;
      const words = box.current?.querySelector<HTMLElement>('[data-words] button') ?? box.current?.querySelector<HTMLElement>('.action-bar button');
      words?.focus({ preventScroll: true });
    });
  }

  function check() {
    const right = isRightOrder(mine, step.groups);
    setCorrect(right);
    onDone(right);
  }

  return (
    <section ref={box} className="flex flex-col gap-4 playing:gap-3">
      <TamaAsks right={correct}>
        <h2 className="text-xl font-black playing:text-[17px] sm:text-2xl">Put the words in order</h2>
        <p className="text-[17px]"><Ja>{step.clue}</Ja></p>
      </TamaAsks>
      <div role="group" aria-label="Your sentence" className="px flex min-h-24 flex-wrap content-start gap-3 bg-tint p-4 playing:min-h-20 playing:gap-2.5 playing:p-3">
        {placed.length === 0 && <p className="self-center text-muted">Tap the words below. Tap one here to take it back.</p>}
        {placed.map((tile, at) => (
          <button
            key={tile}
            type="button"
            lang="ja"
            disabled={correct !== null}
            onClick={() => move(placed.filter((_, i) => i !== at))}
            className={`${TILE} bg-gold text-cocoa`}
          >
            {step.tiles[tile]}
          </button>
        ))}
        {correct && <RedCircle label="Right" animate className="size-9 self-center" />}
      </div>
      {correct === null && (
        <>
          <div data-words role="group" aria-label="Words to use" className="flex min-h-13 flex-wrap gap-3.5 py-1 playing:gap-2.5">
            {step.tiles.map(
              (text, tile) =>
                !placed.includes(tile) && (
                  <button key={tile} type="button" lang="ja" onClick={() => move([...placed, tile])} className={`${TILE} bg-sheet`}>
                    {text}
                  </button>
                ),
            )}
          </div>
          <ActionBar>
            <Button full disabled={placed.length < step.tiles.length} onClick={check}>
              Check
            </Button>
          </ActionBar>
        </>
      )}
      <ActionBar className={correct === null ? "contents" : "playing:gap-3"}>
      <Verdict right={correct}>
          <div className="flex items-center gap-4">
            <SoundButton small text={usual} label="Play the sentence" />
            <p className="text-[17px]">
              <strong>
                {!correct ? "Not this order." : mine.join("") === usual ? "Right." : "Right. This order is more usual:"}
              </strong>{" "}
              <span lang="ja">{usual}</span> <span>({step.reading})</span>
            </p>
          </div>
      </Verdict>
      {correct !== null && next}
      </ActionBar>
    </section>
  );
}
