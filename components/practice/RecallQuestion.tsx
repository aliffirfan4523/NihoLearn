"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Ja } from "@/components/path/Ja";
import { SlipButtons } from "@/components/practice/SlipButtons";
import { TamaAsks, Verdict } from "@/components/street/TamaAsks";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { playJapaneseAudio } from "@/lib/audio";
import type { RecallStep } from "@/lib/practice/steps";
import { matchesWord } from "@/lib/practice/words";

/**
 * Type a word, or a form of one. A miss is not counted until "Next", so that a typing slip
 * can be put right first.
 */
export function RecallQuestion({ step, onDone, onMiss, next, last }: { step: RecallStep; onDone: (correct: boolean) => void; onMiss: () => void; next: ReactNode; last: boolean }) {
  const [typed, setTyped] = useState("");
  const [right, setRight] = useState<boolean | null>(null);
  // "I don't know" is no slip of the finger.
  const [gaveUp, setGaveUp] = useState(false);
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
        <h2 className="text-xl leading-snug font-black playing:text-[17px] sm:text-2xl"><Ja>{step.question}</Ja></h2>
        {step.text && <p lang="ja" className="mt-2 font-kana text-[32px] leading-snug font-semibold playing:text-[26px]">{step.text}</p>}
        <p className="mt-2 text-2xl font-bold playing:text-xl"><Ja>{step.clue}</Ja></p>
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
      {right === null && <Button variant="quiet" onClick={() => { setGaveUp(true); finish(false); }}>I don&apos;t know</Button>}
      <ActionBar className={right === null ? "contents" : "playing:gap-3"}>
        <Verdict right={right}>
          <strong>{right ? "Right." : "Not this one."}</strong> <Ja>{step.reveal}</Ja>
        </Verdict>
        {right === true && next}
        {right === false && gaveUp && <Button full onClick={onMiss}>{last ? "See how it went" : "Next"}</Button>}
        {right === false && !gaveUp && (
          <SlipButtons onRetry={retry} onNext={onMiss} next={last ? "See how it went" : "Next"} />
        )}
      </ActionBar>
    </section>
  );
}
