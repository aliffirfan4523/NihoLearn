"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Ja } from "@/components/path/Ja";
import { useOutbox } from "@/components/lesson/useOutbox";
import { logPractice } from "@/components/practice/log-practice";
import { TamaAsks, Verdict } from "@/components/street/TamaAsks";
import { OrderQuestion } from "@/components/practice/OrderQuestion";
import { RecallQuestion } from "@/components/practice/RecallQuestion";
import { RoundSummary } from "@/components/practice/RoundSummary";
import { WayQuestion } from "@/components/practice/WayQuestions";
import { TraceSquare } from "@/components/trace/TraceSquare";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { RedCircle } from "@/components/ui/Marks";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SoundButton } from "@/components/ui/SoundButton";
import { playJapaneseAudio } from "@/lib/audio";
import { toAnswer } from "@/lib/practice/answers";
import type { ChoiceStep, Step, WriteStep } from "@/lib/practice/steps";
import type { TraceResult } from "@/lib/strokes";
import { useStudyTimer } from "@/lib/use-study-timer";
import { cn } from "@/lib/utils";

/** Asks the steps one at a time, saves the answers and shows how it went. */
export function Round({ steps: round, userId, activity, onAgain, onFinish, actions, ending, play = true }: {
  steps: Step[];
  userId: string;
  activity: string;
  /** Starts again in the page. Without it, a new round is loaded. */
  onAgain?: () => void;
  /** Called once, with the number right, when the last question is answered. */
  onFinish?: (right: number, results: boolean[]) => void;
  /** What to do next, in place of "Go again" and "Back to practice". */
  actions?: ReactNode;
  /** In place of the whole summary, after the last answer. */
  ending?: ReactNode;
  /** False while the questions wait behind something to read. */
  play?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const studiedMinutes = useStudyTimer();
  // The questions being asked again after a miss, if any.
  const [again, setAgain] = useState<Step[] | null>(null);
  const steps = again ?? round;
  const { save, unsaved } = useOutbox(userId);

  const step = steps[index];
  const answered = results.length > index;

  // A question starts at its top, also when "Start" or the last answer was further down.
  const top = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: "start" });
    // The Next button has gone, and the focus with it: go to the new question, so that it is read out
    // and Tab carries on from there. A question with a box to type in has already taken it.
    if (first.current) {
      first.current = false;
    } else {
      focusQuestion(top.current);
    }
  }, [index, again]);

  function record(correct: boolean, trace?: TraceResult) {
    const next = [...results, correct];
    setResults(next);
    if ((step.type === "write" || step.type === "choice" || step.type === "recall") && step.save) {
      const { kind, itemId } = step.save;
      save(trace ? toAnswer(kind, itemId, trace) : { kind, itemId, mode: "read", correct });
    }
    if (next.length === steps.length && !again) {
      const right = next.filter(Boolean).length;
      logPractice({ activity, minutes: studiedMinutes(), right, total: steps.length });
      onFinish?.(right, next);
    }
  }

  if (!step) {
    return ending ?? (
      <RoundSummary
        right={results.filter(Boolean).length}
        total={steps.length}
        onAgain={onAgain}
        actions={actions}
        unsaved={unsaved}
        onRetry={() => {
          // Practice only: the first answer is the one that counts towards reviews.
          setAgain(steps.filter((_, i) => !results[i]).map((s) => (s.type === "write" || s.type === "choice" || s.type === "recall" ? { ...s, save: undefined } : s)));
          setIndex(0);
          setResults([]);
        }}
        toAdd={steps.flatMap((s, i) => (!results[i] && (s.type === "choice" || s.type === "recall") && s.offer ? [s.offer] : []))}
        toReview={steps.filter((_, i) => !results[i]).map((s) => (s.type === "write" ? `${s.character} is ${s.prompt}.` : s.reveal))}
      />
    );
  }

  const next = <NextButton last={index + 1 === steps.length} onClick={() => setIndex(index + 1)} />;
  return (
    <div ref={top} data-play={play || undefined} className="flex max-w-[560px] scroll-mt-3 flex-col gap-6 playing:scroll-mt-16 playing:gap-2.5">
      <ProgressBar ride label="Question" value={Math.min(index + 1, steps.length)} total={steps.length} />
      {step.type === "write" ? (
        <WriteQuestion key={index} step={step} answered={answered} onDone={(result) => record(result.passed, result)} next={next} />
      ) : step.type === "order" ? (
        <OrderQuestion key={index} step={step} onDone={(correct) => record(correct)} next={next} />
      ) : step.type === "choice" ? (
        <ChoiceQuestion key={index} step={step} onDone={(correct) => record(correct)} next={next} />
      ) : step.type === "recall" ? (
        <RecallQuestion key={index} step={step} onDone={(correct) => record(correct)} next={next} onMiss={() => { record(false); setIndex(index + 1); }} last={index + 1 === steps.length} />
      ) : (
        <WayQuestion key={index} step={step} onDone={(correct) => record(correct)} next={next} onMiss={() => { record(false); setIndex(index + 1); }} last={index + 1 === steps.length} />
      )}
    </div>
  );
}

function focusQuestion(within: HTMLElement | null) {
  if (document.activeElement !== document.body) return;
  const question = within?.querySelector("h2");
  if (!question) return;
  question.tabIndex = -1;
  question.classList.add("outline-none");
  question.focus({ preventScroll: true });
}

function NextButton({ last, onClick }: { last: boolean; onClick: () => void }) {
  const button = useRef<HTMLDivElement>(null);
  useEffect(() => {
    button.current?.querySelector("button")?.focus({ preventScroll: true });
    button.current?.scrollIntoView({ block: "nearest" });
  }, []);
  return (
    <div ref={button} className="scroll-mb-24 playing:scroll-mb-0">
      <Button full onClick={onClick}>
        {last ? "See how it went" : "Next"}
      </Button>
    </div>
  );
}

function WriteQuestion({ step, answered, onDone, next }: { step: WriteStep; answered: boolean; onDone: (result: TraceResult) => void; next: ReactNode }) {
  const [passed, setPassed] = useState<boolean | null>(null);
  return (
    <section className="flex flex-col gap-4 playing:gap-3 playing:[--square:max(200px,calc(100svh-355px))]">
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
      {answered && (
        <ActionBar className="playing:gap-2.5">
          {passed === false && <p role="status">You needed some help with this one, so it will come up again.</p>}
          {next}
        </ActionBar>
      )}
    </section>
  );
}

export function ChoiceQuestion({ step, onDone, next }: { step: ChoiceStep; onDone: (correct: boolean) => void; next: ReactNode }) {
  const [picked, setPicked] = useState<string | null>(null);
  useEffect(() => {
    if (step.sound) playJapaneseAudio(step.sound);
  }, [step.sound]);

  function choose(option: string) {
    setPicked(option);
    onDone(option === step.answer);
  }

  // With a keyboard, 1 to 4 answer. Next then takes the focus, so Enter carries on.
  useEffect(() => {
    if (picked !== null) return;
    function onKey(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      if ((event.target as Element).closest("input, textarea, select")) return;
      const option = step.options[Number(event.key) - 1];
      if (option === undefined) return;
      event.preventDefault();
      choose(option);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <section className="flex flex-col gap-4 playing:gap-3">
      <TamaAsks right={picked === null ? null : picked === step.answer}>
      <h2 className="text-xl leading-snug font-black break-keep playing:text-[17px] sm:text-2xl"><Ja>{step.question}</Ja></h2>
      {step.sound && (
        <div className="mt-3 flex items-center gap-4">
          <SoundButton text={step.sound} label="Play it again" />
          {/* A sentence has a second button beside it, so no room for words here. */}
          {!step.slower && <span className="text-muted">Play it again</span>}
          {step.slower && (
            <Button variant="quiet" onClick={() => playJapaneseAudio(step.sound!, { rate: 0.6 })}>
              Slower
            </Button>
          )}
        </div>
      )}
      {step.text && (
        <p lang="ja" className="font-kana text-[32px] leading-snug font-semibold playing:text-[26px]">
          {step.text}
        </p>
      )}
      {step.clue && <p className="text-[17px]"><Ja>{step.clue}</Ja></p>}
      </TamaAsks>
      <div className={cn("flex flex-col gap-4 pt-1 playing:gap-3", step.options.every((o) => o.length <= (step.optionsAreJapanese ? 4 : 8)) && "sm:grid sm:grid-cols-2 playing:grid playing:grid-cols-2")}>
        {step.options.map((option, i) => {
          const right = picked !== null && option === step.answer;
          const wrong = picked === option && option !== step.answer;
          return (
            <button
              key={option}
              type="button"
              disabled={picked !== null}
              lang={step.optionsAreJapanese ? "ja" : undefined}
              data-key={i + 1}
              onClick={() => choose(option)}
              className={cn(
                "numbered flex min-h-14 items-center gap-3 [&>*]:ml-auto px-key bg-sheet px-4 pt-2.5 pb-3.5 text-left text-lg font-bold playing:min-h-13 playing:pt-1.5 playing:pb-3 playing:text-[17px] playing:leading-tight",
                step.optionsAreJapanese && "font-kana text-2xl font-semibold playing:text-xl",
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
      {/* Empty until an answer is picked, so it must not lie over the last one. */}
      <ActionBar className={picked === null ? "contents" : "playing:gap-3"}>
        <Verdict right={picked === null ? null : picked === step.answer}>
          <strong>{picked === step.answer ? "Right." : "Not this one."}</strong> <Ja>{step.reveal}</Ja>
        </Verdict>
        {picked !== null && next}
      </ActionBar>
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
