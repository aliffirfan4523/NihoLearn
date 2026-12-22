"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { logPractice } from "@/components/practice/log-practice";
import { TamaAsks, Verdict } from "@/components/street/TamaAsks";
import { OrderQuestion } from "@/components/practice/OrderQuestion";
import { RoundSummary } from "@/components/practice/RoundSummary";
import { TraceSquare } from "@/components/trace/TraceSquare";
import { Button } from "@/components/ui/Button";
import { RedCircle } from "@/components/ui/Marks";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SoundButton } from "@/components/ui/SoundButton";
import { playJapaneseAudio } from "@/lib/audio";
import { toAnswer } from "@/lib/practice/answers";
import type { ChoiceStep, Step, WriteStep } from "@/lib/practice/steps";
import { createOutbox } from "@/lib/reviews/outbox";
import type { TraceResult } from "@/lib/strokes";
import { useStudyTimer } from "@/lib/use-study-timer";
import { cn } from "@/lib/utils";

/** Asks the steps one at a time, saves the answers and shows how it went. */
export function Round({ steps, userId, activity, onAgain, onFinish, actions }: {
  steps: Step[];
  userId: string;
  activity: string;
  /** Starts again in the page. Without it, a new round is loaded. */
  onAgain?: () => void;
  /** Called once, with the number right, when the last question is answered. */
  onFinish?: (right: number) => void;
  /** What to do next, in place of "Go again" and "Back to practice". */
  actions?: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const studiedMinutes = useStudyTimer();
  const outbox = useMemo(() => (typeof window === "undefined" ? null : createOutbox(userId, window.localStorage)), [userId]);
  useEffect(() => void outbox?.flush(), [outbox]);

  const step = steps[index];
  const answered = results.length > index;

  function record(correct: boolean, trace?: TraceResult) {
    const next = [...results, correct];
    setResults(next);
    if (step.type !== "order" && step.save) {
      const { kind, itemId } = step.save;
      outbox?.add(
        trace
          ? toAnswer(kind, itemId, trace)
          : { clientId: crypto.randomUUID(), kind, itemId, mode: "read", correct, answeredAt: new Date().toISOString() },
      );
      void outbox?.flush();
    }
    if (next.length === steps.length) {
      const right = next.filter(Boolean).length;
      logPractice({ activity, minutes: studiedMinutes(), right, total: steps.length });
      onFinish?.(right);
    }
  }

  if (!step) {
    return (
      <RoundSummary
        right={results.filter(Boolean).length}
        total={steps.length}
        onAgain={onAgain}
        actions={actions}
        toAdd={steps.flatMap((s, i) => (!results[i] && s.type === "choice" && s.offer ? [s.offer] : []))}
        toReview={steps.filter((_, i) => !results[i]).map((s) => (s.type === "write" ? `${s.character} is ${s.prompt}.` : s.reveal))}
      />
    );
  }

  const next = <NextButton last={index + 1 === steps.length} onClick={() => setIndex(index + 1)} />;
  return (
    <div className="flex max-w-[560px] flex-col gap-6">
      <ProgressBar ride label="Question" value={Math.min(index + 1, steps.length)} total={steps.length} />
      {step.type === "write" ? (
        <WriteQuestion key={index} step={step} answered={answered} onDone={(result) => record(result.passed, result)} next={next} />
      ) : step.type === "order" ? (
        <OrderQuestion key={index} step={step} onDone={(correct) => record(correct)} next={next} />
      ) : (
        <ChoiceQuestion key={index} step={step} onDone={(correct) => record(correct)} next={next} />
      )}
    </div>
  );
}

function NextButton({ last, onClick }: { last: boolean; onClick: () => void }) {
  const button = useRef<HTMLDivElement>(null);
  useEffect(() => {
    button.current?.querySelector("button")?.focus({ preventScroll: true });
    button.current?.scrollIntoView({ block: "nearest" });
  }, []);
  return (
    <div ref={button} className="scroll-mb-24">
      <Button full onClick={onClick}>
        {last ? "See how it went" : "Next"}
      </Button>
    </div>
  );
}

function WriteQuestion({ step, answered, onDone, next }: { step: WriteStep; answered: boolean; onDone: (result: TraceResult) => void; next: ReactNode }) {
  const [passed, setPassed] = useState<boolean | null>(null);
  return (
    <section className="flex flex-col gap-4">
      <TamaAsks right={passed}><h2 className="flex items-center gap-3 text-2xl font-black">
        {step.mode === "trace" ? "Trace" : "Write"} {step.prompt}
        {passed && step.mode === "memory" && <RedCircle label="Right from memory" animate className="size-8" />}
      </h2></TamaAsks>
      <div className="max-w-[400px]">
        <TraceSquare
          character={step.character}
          romaji={step.romaji}
          mode={step.mode}
          strokes={step.strokes}
          onComplete={(result) => {
            // Only the first try counts. "Start again" is free practice.
            if (passed !== null) return;
            setPassed(result.passed);
            onDone(result);
          }}
        />
      </div>
      {passed === false && <p role="status">You needed some help with this one, so it will come up again.</p>}
      {answered && next}
    </section>
  );
}

function ChoiceQuestion({ step, onDone, next }: { step: ChoiceStep; onDone: (correct: boolean) => void; next: ReactNode }) {
  const [picked, setPicked] = useState<string | null>(null);
  useEffect(() => {
    if (step.sound) playJapaneseAudio(step.sound);
  }, [step.sound]);

  return (
    <section className="flex flex-col gap-4">
      <TamaAsks right={picked === null ? null : picked === step.answer}>
      <h2 className="text-xl leading-snug font-black break-keep sm:text-2xl">{step.question}</h2>
      {step.sound && (
        <div className="flex items-center gap-4">
          <SoundButton text={step.sound} label="Play it again" />
          <span className="text-muted">Play it again</span>
        </div>
      )}
      {step.text && (
        <p lang="ja" className="font-kana text-[32px] leading-snug font-semibold">
          {step.text}
        </p>
      )}
      {step.clue && <p className="text-[17px]">{step.clue}</p>}
      </TamaAsks>
      <div className="flex flex-col gap-4 pt-1">
        {step.options.map((option) => {
          const right = picked !== null && option === step.answer;
          const wrong = picked === option && option !== step.answer;
          return (
            <button
              key={option}
              type="button"
              disabled={picked !== null}
              lang={step.optionsAreJapanese ? "ja" : undefined}
              onClick={() => {
                setPicked(option);
                onDone(option === step.answer);
              }}
              className={cn(
                "flex min-h-14 items-center justify-between gap-3 px-key bg-sheet px-4 pt-2.5 pb-3.5 text-left text-lg font-bold",
                step.optionsAreJapanese && "font-kana text-2xl font-semibold",
                right && "bg-gold text-cocoa",
                wrong && "bg-mark-soft",
              )}
            >
              {option}
              {right && <RedCircle label="Right answer" animate className="size-7" />}
              {wrong && <Cross />}
            </button>
          );
        })}
      </div>
      <Verdict right={picked === null ? null : picked === step.answer}>
        <strong>{picked === step.answer ? "Right." : "Not this one."}</strong> {step.reveal}
      </Verdict>
      {picked !== null && next}
    </section>
  );
}

function Cross() {
  return (
    <svg role="img" aria-label="Your answer, not right" viewBox="0 0 24 24" className="size-6 shrink-0">
      <path d="M5 5l14 14M19 5L5 19" stroke="var(--mark)" strokeWidth={2.6} strokeLinecap="round" />
    </svg>
  );
}
