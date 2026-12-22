"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { RedCircle } from "@/components/ui/Marks";
import { SoundButton } from "@/components/ui/SoundButton";
import { isRightOrder } from "@/lib/practice/grammar";
import type { OrderStep } from "@/lib/practice/steps";

const TILE = "min-h-13 rounded-[10px] border-[1.5px] px-4 py-2 font-kana text-xl font-semibold transition";

/** Put the tiles in order. Any order that is right in Japanese is accepted. */
export function OrderQuestion({ step, onDone, next }: { step: OrderStep; onDone: (correct: boolean) => void; next: ReactNode }) {
  const [placed, setPlaced] = useState<number[]>([]);
  const [correct, setCorrect] = useState<boolean | null>(null);
  const usual = step.groups.flat().join("");
  const mine = placed.map((i) => step.tiles[i]);

  function check() {
    const right = isRightOrder(mine, step.groups);
    setCorrect(right);
    onDone(right);
  }

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl font-bold">Put the words in order</h2>
      <p className="text-[17px]">{step.clue}</p>
      <div role="group" aria-label="Your sentence" className="flex min-h-20 flex-wrap content-start gap-2 border-b-[1.5px] border-main pb-3">
        {placed.length === 0 && <p className="self-center text-muted">Tap the words below. Tap one here to take it back.</p>}
        {placed.map((tile, at) => (
          <button
            key={tile}
            type="button"
            lang="ja"
            disabled={correct !== null}
            onClick={() => setPlaced(placed.filter((_, i) => i !== at))}
            className={`${TILE} border-main bg-tint text-ink`}
          >
            {step.tiles[tile]}
          </button>
        ))}
        {correct && <RedCircle label="Right" animate className="size-9 self-center" />}
      </div>
      {correct === null && (
        <>
          <div role="group" aria-label="Words to use" className="flex min-h-13 flex-wrap gap-2">
            {step.tiles.map(
              (text, tile) =>
                !placed.includes(tile) && (
                  <button key={tile} type="button" lang="ja" onClick={() => setPlaced([...placed, tile])} className={`${TILE} border-main bg-sheet hover:bg-tint`}>
                    {text}
                  </button>
                ),
            )}
          </div>
          <Button full disabled={placed.length < step.tiles.length} onClick={check}>
            Check
          </Button>
        </>
      )}
      <div role="status">
        {correct !== null && (
          <div className="flex items-center gap-4">
            <SoundButton small text={usual} label="Play the sentence" />
            <p className="text-[17px]">
              <strong className={correct ? undefined : "text-mark-text"}>
                {!correct ? "Not this order." : mine.join("") === usual ? "Right." : "Right. This order is more usual:"}
              </strong>{" "}
              <span lang="ja">{usual}</span> <span className="text-muted">({step.reading})</span>
            </p>
          </div>
        )}
      </div>
      {correct !== null && next}
    </section>
  );
}
