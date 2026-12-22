"use client";

import "./lesson.css";
import { useState, type ReactNode } from "react";
import { SoundButton } from "@/components/lesson/SoundButton";
import { TraceSquare } from "@/components/trace/TraceSquare";
import { Button } from "@/components/ui/Button";
import { KanaSquare } from "@/components/ui/KanaSquare";
import { ago, dayPhrase } from "@/lib/reviews/copy";
import type { Letter } from "@/lib/reviews/lesson";
import { STAGE_DAYS, addDays, type Day } from "@/lib/reviews/schedule";
import { kanaPaths, type TraceResult } from "@/lib/strokes";

/** Two columns on a wide screen, one on a phone, with the square first. */
function SplitStep({ square, children }: { square: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,420px)_minmax(0,1fr)] md:gap-14">
      <div className="mx-auto w-full max-w-[420px]">{square}</div>
      <div className="flex min-w-0 flex-col gap-6">{children}</div>
    </div>
  );
}

/** A new letter: its shape, its sound and a way to remember it. */
export function MeetLetter({ letter, onNext }: { letter: Letter; onNext: () => void }) {
  const { character, romaji, hint, example } = letter;
  const [round, setRound] = useState(0);
  const paths = kanaPaths[character] ?? [];

  return (
    <SplitStep
      square={
        <div className="mx-auto flex max-w-[280px] flex-col gap-2.5 md:max-w-none">
          <svg role="img" aria-label={`${character}, drawn stroke by stroke`} viewBox="0 0 109 109" className="px block aspect-square w-full bg-sheet">
            <path d="M54.5 0V109M0 54.5H109" stroke="var(--line)" strokeWidth={0.7} strokeDasharray="3 3" />
            <g fill="none" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
              {paths.map((d) => <path key={d} d={d} stroke="var(--guide)" />)}
              <g key={round}>
                {paths.map((d, i) => (
                  <path key={d} d={d} pathLength={1} stroke="var(--ink)" className="letter-stroke" style={{ animationDelay: `${0.4 + i * 0.9}s` }} />
                ))}
              </g>
            </g>
          </svg>
          {paths.length > 1 && (
            <div className="grid grid-cols-4 gap-2.5" aria-hidden="true">
              {paths.map((d, i) => <KanaSquare key={d} character={character} upTo={i + 1} weight={7} label="" />)}
            </div>
          )}
          <Button variant="quiet" onClick={() => setRound(round + 1)}>Watch again</Button>
        </div>
      }
    >
      <div className="flex items-center gap-5">
        <h1 className="font-sign text-[52px] leading-tight md:text-[72px]">{romaji}</h1>
        <SoundButton text={character} />
      </div>
      {hint && (
        <section className="flex flex-col gap-1.5">
          <h2 className="font-sign text-xl leading-tight">Remember it</h2>
          <p className="text-[17px] leading-relaxed">{hint}</p>
        </section>
      )}
      {example && (
        <section className="flex flex-col gap-1.5">
          <h2 className="font-sign text-xl leading-tight">You will see it in</h2>
          <p className="flex flex-wrap items-baseline gap-x-3 text-[17px]">
            <span lang="ja" className="font-kana text-[32px] leading-tight font-semibold">{example.word}</span>
            <span><span data-romaji>{example.romaji}, </span>{example.meaning.toLowerCase()}</span>
          </p>
        </section>
      )}
      <Button full onClick={onNext}>Trace <span lang="ja">{character}</span></Button>
    </SplitStep>
  );
}

export function TraceLetter({ letter, again, onResult, onNext }: {
  letter: Letter;
  /** Shown after a miss, not for the first time. */
  again: boolean;
  onResult: (result: TraceResult) => void;
  onNext: () => void;
}) {
  const [done, setDone] = useState(false);
  return (
    <SplitStep
      square={
        <TraceSquare
          character={letter.character}
          romaji={letter.romaji}
          mode="trace"
          onComplete={(result) => { setDone(true); onResult(result); }}
        />
      }
    >
      <div className="flex items-center gap-5">
        <h1 className="font-sign text-[40px] leading-tight md:text-[56px]">Trace <span lang="ja">{letter.character}</span></h1>
        <SoundButton text={letter.character} />
      </div>
      <p className="text-[17px] leading-relaxed">
        {again
          ? "Follow the guide once more. It comes back tomorrow, so there is nothing to catch up on now."
          : <>This is <strong>{letter.romaji}</strong>. Start at the coral dot. You will write it without the guide in a moment.</>}
      </p>
      <Button full variant={done ? "primary" : "quiet"} onClick={onNext}>{done ? "Next" : "Skip tracing"}</Button>
    </SplitStep>
  );
}

export function WriteLetter({ letter, today, isCheck, onResult, onNext }: {
  letter: Letter;
  today: Day;
  /** The learner has not been taught this one here yet. */
  isCheck: boolean;
  onResult: (correct: boolean, result?: TraceResult) => void;
  onNext: () => void;
}) {
  const [passed, setPassed] = useState<boolean | null>(null);

  function finish(correct: boolean, result?: TraceResult) {
    onResult(correct, result);
    // The first attempt decides what the learner is told.
    if (passed === null) setPassed(correct);
  }

  function giveUp() {
    finish(false);
    onNext();
  }

  return (
    <SplitStep
      square={<TraceSquare character={letter.character} romaji={letter.romaji} mode="memory" onComplete={(result) => finish(result.passed, result)} />}
    >
      <div className="flex flex-col gap-2">
        <p className="text-[17px]">Write from memory, in {letter.script}</p>
        <div className="flex items-center gap-5">
          <h1 className="font-sign text-[52px] leading-tight md:text-[72px]">{letter.romaji}</h1>
          <SoundButton text={letter.character} />
        </div>
        <p className="text-base text-muted">
          {letter.lastDay ? `Last seen ${ago(letter.lastDay, today)}` : isCheck ? "Try it first. It is fine not to know." : "You traced this a moment ago."}
        </p>
      </div>
      {passed === null ? (
        <Button full variant="quiet" onClick={giveUp}>I don&apos;t remember</Button>
      ) : (
        <>
          <p role="status" className="text-[17px] leading-relaxed">
            {passed
              ? isCheck
                ? `You already know this one. It comes back ${dayPhrase(addDays(today, STAGE_DAYS[1]), today)}.`
                : "Remembered."
              : "Not from memory yet. Trace it once more, and it comes back tomorrow."}
          </p>
          <Button full onClick={onNext}>Next</Button>
        </>
      )}
    </SplitStep>
  );
}
