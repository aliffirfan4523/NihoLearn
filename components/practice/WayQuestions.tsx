"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Ja } from "@/components/path/Ja";
import { SlipButtons } from "@/components/practice/SlipButtons";
import { TamaAsks, Verdict } from "@/components/street/TamaAsks";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { SoundButton } from "@/components/ui/SoundButton";
import { playJapaneseAudio } from "@/lib/audio";
import type { BuildStep, SayStep, TypeStep } from "@/lib/practice/steps";
import { matchesKana } from "@/lib/practice/typing";
import { cn } from "@/lib/utils";

type Props<S> = { step: S; onDone: (correct: boolean) => void; next: ReactNode };
/** With `onMiss`, a typed miss can be retried, and only moving on counts it. */
type Typed = Props<TypeStep> & { onMiss?: () => void; last?: boolean };

/** The ways to practise that need neither a choice of four nor the writing square. */
export function WayQuestion({ step, onMiss, last, ...rest }: Props<TypeStep | SayStep | BuildStep> & Pick<Typed, "onMiss" | "last">) {
  if (step.type === "type") return <TypeQuestion step={step} onMiss={onMiss} last={last} {...rest} />;
  if (step.type === "say") return <SayQuestion step={step} {...rest} />;
  return <BuildQuestion step={step} {...rest} />;
}

function Frame({ title, right, children }: { title: string; right: boolean | null; children?: ReactNode }) {
  return (
    <TamaAsks right={right}>
      <h2 className="text-xl leading-snug font-black playing:text-[17px] sm:text-2xl">{title}</h2>
      {children}
    </TamaAsks>
  );
}

function BigLetter({ text }: { text: string }) {
  return <p lang="ja" className="text-center font-kana text-[88px] leading-none font-semibold playing:text-[64px]">{text}</p>;
}

function After({ right, reveal, next }: { right: boolean | null; reveal: string; next: ReactNode }) {
  return (
    <ActionBar className={right === null ? "contents" : "playing:gap-3"}>
      <Verdict right={right}>
        <strong>{right ? "Right." : "Not this one."}</strong> <Ja>{reveal}</Ja>
      </Verdict>
      {right !== null && next}
    </ActionBar>
  );
}

function TypeQuestion({ step, onDone, onMiss, next, last }: Typed) {
  const [typed, setTyped] = useState("");
  const [right, setRight] = useState<boolean | null>(null);
  // "I don't know" is no slip of the finger.
  const [gaveUp, setGaveUp] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus({ preventScroll: true }), []);

  function finish(correct: boolean) {
    if (right !== null) return;
    setRight(correct);
    // A miss counts on "Next", so that a typing slip can be put right first.
    if (correct || !onMiss) onDone(correct);
    playJapaneseAudio(step.character);
  }

  function retry() {
    setRight(null);
    input.current?.focus();
    input.current?.select();
  }

  return (
    <section className="flex flex-col gap-4 playing:gap-3">
      <Frame title="Type how it sounds" right={right}>
        <BigLetter text={step.character} />
      </Frame>
      <form
        className="flex gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (typed.trim()) finish(matchesKana(typed, step));
        }}
      >
        <input
          ref={input}
          aria-label="Its sound, in our letters"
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
      <After right={right} reveal={step.reveal} next={right || !onMiss ? next : gaveUp
        ? <Button full onClick={onMiss}>{last ? "See how it went" : "Next"}</Button>
        : <SlipButtons onRetry={retry} onNext={onMiss} next={last ? "See how it went" : "Next"} />} />
    </section>
  );
}

function SayQuestion({ step, onDone, next }: Props<SayStep>) {
  const [heard, setHeard] = useState(false);
  const [right, setRight] = useState<boolean | null>(null);

  function judge(correct: boolean) {
    setRight(correct);
    onDone(correct);
  }

  return (
    <section className="flex flex-col gap-4 playing:gap-3">
      <Frame title="Say it out loud" right={right}>
        <BigLetter text={step.character} />
      </Frame>
      {heard ? (
        <>
          <div className="flex items-center justify-center gap-4">
            <SoundButton text={step.character} label="Hear it again" />
            <p className="text-2xl font-black">{step.romaji}</p>
          </div>
          {right === null && (
            <ActionBar className="grid grid-cols-2 gap-3">
              <Button variant="second" onClick={() => judge(false)}>Not yet</Button>
              <Button onClick={() => judge(true)}>I had it</Button>
            </ActionBar>
          )}
        </>
      ) : (
        <ActionBar>
          <Button full onClick={() => { setHeard(true); playJapaneseAudio(step.character); }}>Hear it</Button>
        </ActionBar>
      )}
      <After right={right} reveal={step.reveal} next={next} />
    </section>
  );
}

function BuildQuestion({ step, onDone, next }: Props<BuildStep>) {
  const length = [...step.answer].length;
  const [picked, setPicked] = useState<number[]>([]);
  const [right, setRight] = useState<boolean | null>(null);
  useEffect(() => playJapaneseAudio(step.answer), [step.answer]);

  function pick(tile: number) {
    const chosen = [...picked, tile];
    setPicked(chosen);
    if (chosen.length < length) return;
    const correct = chosen.map((i) => step.tiles[i]).join("") === step.answer;
    setRight(correct);
    onDone(correct);
  }

  return (
    <section className="flex flex-col gap-4 playing:gap-3">
      <Frame title="Build the word you hear" right={right}>
        <div className="mt-3 flex items-center gap-4">
          <SoundButton text={step.answer} label="Play it again" />
          <p className="text-[17px]">{step.meaning}</p>
        </div>
      </Frame>
      <div className="flex justify-center gap-2" role="group" aria-label="Your word">
        {Array.from({ length }, (_, slot) => (
          <button
            key={slot}
            type="button"
            lang="ja"
            aria-label={picked[slot] === undefined ? "Empty" : `Take back ${step.tiles[picked[slot]]}`}
            disabled={right !== null || picked[slot] === undefined}
            onClick={() => setPicked(picked.filter((_, i) => i !== slot))}
            className="flex size-14 items-center justify-center px bg-tint font-kana text-3xl font-semibold"
          >
            {picked[slot] === undefined ? "" : step.tiles[picked[slot]]}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {step.tiles.map((tile, i) => (
          <button
            key={i}
            type="button"
            lang="ja"
            disabled={right !== null || picked.includes(i)}
            onClick={() => pick(i)}
            className={cn("size-14 px-key bg-sheet pb-1 font-kana text-2xl font-semibold", picked.includes(i) && "opacity-30")}
          >
            {tile}
          </button>
        ))}
      </div>
      <After right={right} reveal={step.reveal} next={next} />
    </section>
  );
}
