"use client";

import "./lesson.css";
import { useState, type ReactNode } from "react";
import { SoundButton } from "@/components/lesson/SoundButton";
import { Ja } from "@/components/path/Ja";
import { TraceSquare } from "@/components/trace/TraceSquare";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { KanaSquare } from "@/components/ui/KanaSquare";
import { ago, dayPhrase } from "@/lib/reviews/copy";
import type { Letter } from "@/lib/reviews/lesson";
import { STAGE_DAYS, addDays, type Day } from "@/lib/reviews/schedule";
import { kanaPaths, type TraceResult } from "@/lib/strokes";
import { cn } from "@/lib/utils";

/**
 * Two columns on a wide screen, with the square on the left. On a phone: what to do, then the square, then the rest.
 * The square shrinks on a short phone (--square), so its buttons and the next step stay in view.
 */
function SplitStep({ prompt, square, children }: { prompt: ReactNode; square: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 md:grid max-md:[--square:max(200px,calc(100svh-374px))] md:grid-cols-[minmax(0,420px)_minmax(0,1fr)] md:grid-rows-[auto_1fr] md:gap-x-14 md:gap-y-6">
      <div className="min-w-0 md:col-start-2 md:row-start-1">{prompt}</div>
      <div className="mx-auto w-full max-w-[420px] md:col-start-1 md:row-span-2 md:row-start-1">{square}</div>
      {/* No box on a phone, so the bar at the end can stay on screen from the start. */}
      <div className="min-w-0 max-md:contents md:col-start-2 md:row-start-2 md:flex md:flex-col md:gap-6">{children}</div>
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
      prompt={
        <div className="flex items-center gap-5">
          <h1 className="font-sign text-[40px] leading-tight md:text-[72px]">{romaji}</h1>
          <SoundButton text={character} />
        </div>
      }
      square={
        <div className="grid grid-cols-[minmax(0,1fr)_104px] items-center gap-3.5 md:flex md:flex-col md:items-stretch md:gap-2.5">
          <svg role="img" aria-label={`${character}, drawn stroke by stroke`} viewBox="0 0 109 109" className="px block aspect-square w-full bg-sheet max-md:row-span-2">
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
            <div className="grid grid-cols-2 gap-2.5 self-end md:grid-cols-4 md:self-auto" aria-hidden="true">
              {paths.map((d, i) => <KanaSquare key={d} character={character} upTo={i + 1} weight={7} label="" />)}
            </div>
          )}
          <Button variant="quiet" className="max-md:col-start-2 max-md:self-start max-md:px-1" onClick={() => setRound(round + 1)}>Watch again</Button>
        </div>
      }
    >
      {hint && (
        <section className="flex flex-col gap-1.5">
          <h2 className="font-sign text-xl leading-tight">Remember it</h2>
          <p className="text-[17px] leading-relaxed"><Ja>{hint}</Ja></p>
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
      <ActionBar><Button full onClick={onNext}><span>Trace <span lang="ja">{character}</span></span></Button></ActionBar>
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
      prompt={
        <div className="flex items-center gap-5">
          <h1 className="font-sign text-[32px] leading-tight md:text-[56px]">Trace <span lang="ja">{letter.character}</span></h1>
          <SoundButton text={letter.character} />
          {again && <p className="min-w-0 text-[15px] leading-snug md:hidden">Once more. It comes back tomorrow.</p>}
        </div>
      }
      square={
        <TraceSquare
          character={letter.character}
          romaji={letter.romaji}
          mode="trace"
          onComplete={(result) => { setDone(true); onResult(result); }}
        />
      }
    >
      {/* On a phone the square says where to start, and the line above it the rest. */}
      <p className="text-[17px] leading-relaxed max-md:hidden">
        {again
          ? "Follow the guide once more. It comes back tomorrow, so there is nothing to catch up on now."
          : <>This is <strong>{letter.romaji}</strong>. Start at the coral dot. You will write it without the guide in a moment.</>}
      </p>
      <ActionBar><Button full variant={done ? "primary" : "quiet"} onClick={onNext}>{done ? "Next" : "Skip tracing"}</Button></ActionBar>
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
      prompt={
        <div className="flex items-center gap-x-4 gap-y-2 md:grid md:grid-cols-[auto_1fr] md:gap-x-5">
          <h1 className="font-sign text-[40px] leading-tight md:row-start-2 md:text-[72px]">{letter.romaji}</h1>
          <SoundButton text={letter.character} />
          <div className="min-w-0 leading-snug md:contents">
            <p className="text-base md:col-span-2 md:row-start-1 md:text-[17px]">Write from memory, in {letter.script}</p>
            <p className={cn("text-[15px] text-muted md:col-span-2 md:row-start-3 md:text-base", !letter.lastDay && !isCheck && "max-md:hidden")}>
              {letter.lastDay ? `Last seen ${ago(letter.lastDay, today)}` : isCheck ? "Try it first. It is fine not to know." : "You traced this a moment ago."}
            </p>
          </div>
        </div>
      }
      square={<TraceSquare character={letter.character} romaji={letter.romaji} mode="memory" onComplete={(result) => finish(result.passed, result)} />}
    >
      {passed === null ? (
        <ActionBar><Button full variant="quiet" onClick={giveUp}>I don&apos;t remember</Button></ActionBar>
      ) : (
        <ActionBar className="max-md:gap-2 md:gap-6">
          <p role="status" className="text-[17px] leading-relaxed">
            {passed
              ? isCheck
                ? `You already know this one. It comes back ${dayPhrase(addDays(today, STAGE_DAYS[1]), today)}.`
                : "Remembered."
              : "Not from memory yet. Trace it once more, and it comes back tomorrow."}
          </p>
          <Button full onClick={onNext}>Next</Button>
        </ActionBar>
      )}
    </SplitStep>
  );
}
