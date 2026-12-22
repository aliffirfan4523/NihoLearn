"use client";

import { useEffect, useRef, useState } from "react";
import type { TraceMode, TraceResult } from "@/lib/strokes";
import { TraceSquare } from "./TraceSquare";

type Props = {
  character: string;
  romaji?: string;
  onComplete?: (result: TraceResult) => void;
};

/** Trace a letter, then write it with no guide. Change the `key` for another letter. */
export function KanaWriter({ character, romaji, onComplete }: Props) {
  const [mode, setMode] = useState<TraceMode>("trace");
  const [finished, setFinished] = useState(false);

  const square = useRef<HTMLDivElement>(null);
  const nextStep = useRef<HTMLButtonElement>(null);

  // On a phone the button and the top of the square don't always fit together.
  useEffect(() => {
    if (finished) nextStep.current?.scrollIntoView({ block: "nearest" });
  }, [finished]);

  function switchTo(next: TraceMode) {
    setMode(next);
    setFinished(false);
    square.current?.scrollIntoView({ block: "nearest" });
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <div ref={square} className="scroll-m-2">
        <TraceSquare
          key={mode}
          character={character}
          romaji={romaji}
          mode={mode}
          onComplete={(result) => {
            setFinished(true);
            onComplete?.(result);
          }}
        />
      </div>
      {(finished || mode === "memory") && (
        <button
          ref={nextStep}
          type="button"
          onClick={() => switchTo(mode === "trace" ? "memory" : "trace")}
          className="min-h-[52px] scroll-m-4 rounded-[10px] bg-start px-4 text-[17px] font-bold text-on-start focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-current"
        >
          {mode === "trace" ? "Now write it from memory" : "Trace it again"}
        </button>
      )}
    </div>
  );
}
