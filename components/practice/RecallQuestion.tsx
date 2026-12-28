"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Ja } from "@/components/path/Ja";
import { TamaAsks, Verdict } from "@/components/street/TamaAsks";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { playJapaneseAudio } from "@/lib/audio";
import type { RecallStep } from "@/lib/practice/steps";
import { matchesWord } from "@/lib/practice/words";

/**
 * Type the word for an English meaning. A miss is not counted until "Next", so that a typing slip
 * can be put right first.
 */
export function RecallQuestion({ step, onDone, onMiss, next, last }: { step: RecallStep; onDone: (correct: boolean) => void; onMiss: () => void; next: ReactNode; last: boolean }) {
  const [typed, setTyped] = useState("");
  const [right, setRight] = useState<boolean | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus({ preventScroll: true }), []);

  function finish(correct: boolean) {
    if (right !== null) return;
    setRight(correct);
    if (correct) onDone(true);
    playJapaneseAudio(step.accept[0].reading);
  }

  function retry() {
    setRight(null);
    input.current?.focus();
    input.current?.select();
  }

  return (
    <section className="flex flex-col gap-4 playing:gap-3">
      <TamaAsks right={right}>
        <h2 className="text-xl leading-snug font-black playing:text-[17px] sm:text-2xl">Type it in Japanese</h2>
        <p className="mt-2 text-2xl font-bold playing:text-xl">{step.clue}</p>
      </TamaAsks>
      <form
        className="flex gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (typed.trim()) finish(matchesWord(typed, step));
        }}
      >
        <input
          ref={input}
          aria-label="The word, in kana or English letters"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          readOnly={right !== null}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          className="min-h-13 w-full min-w-0 px bg-sheet px-4 text-xl font-bold"
        />
        {right === null && <Button type="submit" disabled={!typed.trim()}>Check</Button>}
      </form>
      {right === null && <Button variant="quiet" onClick={() => finish(false)}>I don&apos;t know</Button>}
      <ActionBar className={right === null ? "contents" : "playing:gap-3"}>
        <Verdict right={right}>
          <strong>{right ? "Right." : "Not this one."}</strong> <Ja>{step.reveal}</Ja>
        </Verdict>
        {right === true && next}
        {right === false && (
          <div className="grid grid-cols-2 gap-3">
            <Button variant="second" onClick={retry}>I mistyped</Button>
            <Button onClick={onMiss}>{last ? "See how it went" : "Next"}</Button>
          </div>
        )}
      </ActionBar>
    </section>
  );
}
