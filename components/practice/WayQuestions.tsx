"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Ja } from "@/components/path/Ja";
import { SlipButtons } from "@/components/practice/SlipButtons";
import { TamaAsks, Verdict } from "@/components/street/TamaAsks";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { SoundButton } from "@/components/ui/SoundButton";
import { playJapaneseAudio } from "@/lib/audio";
import type { BuildStep, MatchStep, SayStep, TypeStep } from "@/lib/practice/steps";
import { matchesKana, matchesSentence } from "@/lib/practice/typing";
import { cn } from "@/lib/utils";

type Props<S> = { step: S; onDone: (correct: boolean) => void; next: ReactNode };
/** With `onMiss`, a typed miss can be retried, and only moving on counts it. */
type Typed = Props<TypeStep> & { onMiss?: () => void; last?: boolean };

/** The ways to practise that need neither a choice of four nor the writing square. */
export function WayQuestion({ step, onMiss, last, ...rest }: Props<TypeStep | SayStep | BuildStep | MatchStep> & Pick<Typed, "onMiss" | "last">) {
  if (step.type === "type") return <TypeQuestion step={step} onMiss={onMiss} last={last} {...rest} />;
  if (step.type === "say") return <SayQuestion step={step} {...rest} />;
  if (step.type === "match") return <MatchQuestion step={step} {...rest} />;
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
  const long = [...text].length > 3;
  return <p lang="ja" className={cn("text-center font-kana leading-none font-semibold", long ? "text-[52px] playing:text-[40px]" : "text-[88px] playing:text-[64px]")}>{text}</p>;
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
      <Frame title={step.isWord ? "Read the word, type how it sounds" : "Type how it sounds"} right={right}>
        <BigLetter text={step.character} />
      </Frame>
      <form
        className="flex gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (typed.trim()) finish(step.isWord ? matchesSentence(typed, { japanese: step.character, reading: step.character }) : matchesKana(typed, step));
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

type Side = "japanese" | "latin";

function MatchQuestion({ step, onDone, next }: Props<MatchStep>) {
  const [picked, setPicked] = useState<{ side: Side; value: string } | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [wrong, setWrong] = useState<{ japanese: string; latin: string } | null>(null);
  const [missed, setMissed] = useState(false);
  const finished = done.length === step.pairs.length;

  function pick(side: Side, value: string) {
    if (finished) return;
    setWrong(null);
    // The sound is an extra here: without it, no notice comes to lie over the tiles.
    if (side === "japanese") playJapaneseAudio(step.pairs.find((p) => p.japanese === value)?.say ?? value, { onError: () => {} });
    if (!picked || picked.side === side) return setPicked({ side, value });
    const tried = side === "japanese" ? { japanese: value, latin: picked.value } : { japanese: picked.value, latin: value };
    setPicked(null);
    if (!step.pairs.some((p) => p.japanese === tried.japanese && p.latin === tried.latin)) {
      setMissed(true);
      return setWrong(tried);
    }
    setDone([...done, tried.japanese]);
    if (done.length + 1 === step.pairs.length) onDone(!missed);
  }

  const partner = (latin: string) => step.pairs.find((p) => p.latin === latin)!.japanese;
  const tile = (side: Side, value: string) => {
    const paired = done.includes(side === "japanese" ? value : partner(value));
    const chosen = picked?.side === side && picked.value === value;
    return (
      <button
        key={value}
        type="button"
        data-side={side}
        lang={side === "japanese" ? "ja" : undefined}
        aria-pressed={chosen}
        aria-disabled={paired || undefined}
        onClick={() => !paired && pick(side, value)}
        className={cn(
          "flex min-h-14 w-full items-center justify-center px-key bg-sheet px-2 pt-1 pb-2 text-center leading-tight font-bold playing:min-h-12",
          side === "japanese" ? "font-kana text-2xl font-semibold" : "text-[15px]",
          chosen && "bg-tint",
          wrong?.[side] === value && "bg-mark-soft",
          paired && "bg-gold text-cocoa opacity-70",
        )}
      >
        <span className="line-clamp-2 break-words">{value}</span>
        {paired && <span className="sr-only">, matched</span>}
      </button>
    );
  };

  return (
    <section className="flex flex-col gap-4 playing:gap-3">
      <Frame title="Tap the pairs" right={finished ? !missed : null} />
      <div className="grid grid-cols-2 gap-x-4">
        <div className="flex flex-col gap-3 playing:gap-2">{step.pairs.map((p) => tile("japanese", p.japanese))}</div>
        <div className="flex flex-col gap-3 playing:gap-2">{step.order.map((latin) => tile("latin", latin))}</div>
      </div>
      <p role="status" className="sr-only">{wrong ? `${wrong.japanese} and ${wrong.latin} do not go together.` : ""}</p>
      <ActionBar className={finished ? "playing:gap-3" : "contents"}>
        <Verdict right={finished ? !missed : null}>
          <strong>{missed ? "All matched, with a slip." : "All matched."}</strong>
        </Verdict>
        {finished && next}
      </ActionBar>
    </section>
  );
}
