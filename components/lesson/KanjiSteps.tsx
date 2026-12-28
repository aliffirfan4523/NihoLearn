"use client";

import "./lesson.css";
import { useState, type ReactNode } from "react";
import { SoundButton } from "@/components/lesson/SoundButton";
import { SplitStep } from "@/components/lesson/SplitStep";
import { TraceSquare } from "@/components/trace/TraceSquare";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { ago } from "@/lib/reviews/copy";
import type { KanjiCard } from "@/lib/reviews/lesson";
import type { Day } from "@/lib/reviews/schedule";
import type { TraceResult } from "@/lib/strokes";


/** A new kanji: what it means, how it is read and how it is drawn. */
export function MeetKanji({ kanji, onNext }: { kanji: KanjiCard; onNext: () => void }) {
  const { character, meaning, reading, strokes } = kanji;
  const [round, setRound] = useState(0);
  return (
    <SplitStep
      prompt={
        <div className="flex items-center gap-4">
          <h1 className="min-w-0 font-sign text-[30px] leading-tight first-letter:uppercase md:text-[56px]">{meaning}</h1>
          {reading && <SoundButton text={reading.split("、")[0].replace(/[.-]/g, "")} />}
        </div>
      }
      square={
        <div className="flex flex-col items-center gap-2.5">
          <svg role="img" aria-label={`${character}, drawn stroke by stroke`} viewBox="0 0 109 109" className="px block aspect-square w-full bg-sheet max-md:max-w-(--square)">
            <path d="M54.5 0V109M0 54.5H109" stroke="var(--line)" strokeWidth={0.7} strokeDasharray="3 3" />
            <g fill="none" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
              {strokes.map((d) => <path key={d} d={d} stroke="var(--guide)" />)}
              <g key={round}>
                {strokes.map((d, i) => (
                  <path key={d} d={d} pathLength={1} stroke="var(--ink)" className="letter-stroke" style={{ animationDelay: `${0.4 + i * 0.7}s` }} />
                ))}
              </g>
            </g>
          </svg>
          <Button variant="quiet" onClick={() => setRound(round + 1)}>Watch again</Button>
        </div>
      }
    >
      <p className="text-[17px] leading-relaxed">
        A kanji, <span lang="ja" className="font-kana text-[28px] font-semibold">{character}</span>.
        {reading && <> Read it <span lang="ja" className="font-kana text-xl font-semibold">{reading}</span>.</>}
      </p>
      <ActionBar><Button full onClick={onNext}><span>Trace <span lang="ja">{character}</span></span></Button></ActionBar>
    </SplitStep>
  );
}

export function TraceKanji({ kanji, again, onNext }: { kanji: KanjiCard; again: boolean; onNext: () => void }) {
  const [done, setDone] = useState(false);
  return (
    <SplitStep
      prompt={
        <div className="flex items-center gap-5">
          <h1 className="font-sign text-[32px] leading-tight md:text-[56px]">Trace <span lang="ja">{kanji.character}</span></h1>
          <p className="min-w-0 text-[17px] leading-snug">{kanji.meaning}</p>
        </div>
      }
      square={<TraceSquare character={kanji.character} romaji={kanji.meaning} strokes={kanji.strokes} mode="trace" onComplete={() => setDone(true)} />}
    >
      <p className="text-[17px] leading-relaxed max-md:hidden">
        {again ? "Follow the guide once more. It comes back tomorrow, so there is nothing to catch up on now." : "Start at the coral dot. You will write it without the guide in a moment."}
      </p>
      <ActionBar><Button full variant={done ? "primary" : "quiet"} onClick={onNext}>{done ? "Next" : "Skip tracing"}</Button></ActionBar>
    </SplitStep>
  );
}

export function WriteKanji({ kanji, today, onResult, onNext }: {
  kanji: KanjiCard;
  today: Day;
  onResult: (correct: boolean, result?: TraceResult) => void;
  onNext: () => void;
}) {
  const [passed, setPassed] = useState<boolean | null>(null);
  function finish(correct: boolean, result?: TraceResult) {
    onResult(correct, result);
    if (passed === null) setPassed(correct);
  }
  return (
    <SplitStep
      prompt={
        <div>
          <p className="text-base md:text-[17px]">Write the kanji from memory</p>
          <h1 className="font-sign text-[30px] leading-tight first-letter:uppercase md:text-[56px]">{kanji.meaning}</h1>
          <p className="text-[15px] text-muted md:text-base">
            {kanji.reading && <span lang="ja">{kanji.reading}</span>}
            {kanji.lastDay && ` · last seen ${ago(kanji.lastDay, today)}`}
          </p>
        </div>
      }
      square={<TraceSquare character={kanji.character} romaji={kanji.meaning} strokes={kanji.strokes} mode="memory" onComplete={(result) => finish(result.passed, result)} />}
    >
      {passed === null ? (
        <ActionBar><Button full variant="quiet" onClick={() => { finish(false); onNext(); }}>I don&apos;t remember</Button></ActionBar>
      ) : (
        <ActionBar className="max-md:gap-2 md:gap-6">
          <p role="status" className="text-[17px] leading-relaxed">{passed ? "Remembered." : "Not from memory yet. Trace it once more, and it comes back tomorrow."}</p>
          <Button full onClick={onNext}>Next</Button>
        </ActionBar>
      )}
    </SplitStep>
  );
}
