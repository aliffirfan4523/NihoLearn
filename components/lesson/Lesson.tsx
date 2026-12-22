"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LessonDone, type Outcome } from "@/components/lesson/LessonDone";
import { MeetLetter, TraceLetter, WriteLetter } from "@/components/lesson/LetterSteps";
import { LearnWord, RecallWord } from "@/components/lesson/WordSteps";
import { Pixels } from "@/components/street/Pixels";
import { TownFoot } from "@/components/street/TownScene";
import { train } from "@/lib/street/scenery";
import { useOutbox } from "@/components/lesson/useOutbox";
import { afterStep, startSteps, type LessonPlan, type Letter, type Step } from "@/lib/reviews/lesson";
import type { Day } from "@/lib/reviews/schedule";
import type { TraceResult } from "@/lib/strokes";

export function Lesson({ userId, plan, today, dueTomorrow, stage }: {
  userId: string;
  plan: LessonPlan;
  today: Day;
  /** Ids of items already due tomorrow, before this lesson. */
  dueTomorrow: string[];
  /** The stage on the path this lesson belongs to. */
  stage?: { number: number; title: string };
}) {
  const [steps, setSteps] = useState<Step[]>(() => startSteps(plan));
  const [index, setIndex] = useState(0);
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const { save, unsaved } = useOutbox(userId);
  // The last step answered: only its first attempt changes the lesson.
  const answeredStep = useRef(-1);
  const top = useRef<HTMLElement>(null);

  // Each step is a new screen: start at its top, and let screen readers know.
  useEffect(() => {
    if (index === 0) return;
    window.scrollTo(0, 0);
    top.current?.focus({ preventScroll: true });
  }, [index]);

  const step = steps[index];
  const isNew = (itemId: string) => plan.fresh.some((f) => f.itemId === itemId);
  const next = () => setIndex((i) => i + 1);

  function answer(correct: boolean, result?: TraceResult) {
    const { type, item } = step;
    const mistake = correct ? undefined : result?.mistakes[0]?.kind;
    save({
      kind: item.kind,
      itemId: item.itemId,
      mode: item.kind === "word" ? "read" : "write",
      correct,
      mistake,
      ink: correct ? result?.ink : undefined,
      alreadyKnew: type === "check" || undefined,
    });

    if (answeredStep.current === index) return;
    answeredStep.current = index;

    const before = outcomes.find((o) => o.item.itemId === item.itemId);
    if (!before) {
      setOutcomes([...outcomes, { item, correct, missed: !correct, mistake, isNew: isNew(item.itemId) }]);
    } else if (correct) {
      // Taught after a missed check, or practised again at the end.
      setOutcomes(outcomes.map((o) => (o === before ? { ...o, correct } : o)));
    }
    setSteps(afterStep(steps, index, correct, outcomes.filter((o) => o.missed).length));
  }

  function practise(letter: Letter) {
    setSteps([...steps, { type: "write", item: letter }]);
  }

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <header className="sticky top-0 z-10 border-b-[3px] border-edge bg-cocoa text-on-cocoa">
        <div className="mx-auto flex max-w-[1040px] items-center gap-5 px-5 py-2.5">
          <Link href="/" className="inline-flex min-h-11 items-center text-base font-bold underline underline-offset-4">Stop</Link>
          <Squares done={Math.min(index, steps.length)} total={steps.length} />
          <span className="ml-auto shrink-0 text-base font-bold">{step ? label(steps, index, plan) : "Finished"}</span>
        </div>
      </header>

      <main ref={top} tabIndex={-1} className="mx-auto w-full max-w-[1040px] flex-1 px-5 pt-6 pb-8 outline-none md:pt-12">
        {step && unsaved && (
          <p role="status" className="mb-5 border-[1.5px] border-line bg-tint px-4 py-3 text-base">
            <strong>{unsaved === "offline" ? "You are offline." : "We can't reach our server."}</strong> Keep writing. This lesson is kept on this device and will be saved when you reconnect.
          </p>
        )}
        {step ? (
          <CurrentStep
            key={index}
            step={step}
            again={steps[index - 1]?.type === "write" && steps[index - 1].item === step.item}
            today={today}
            onAnswer={answer}
            onTrace={(result) => save({ kind: "kana", itemId: step.item.itemId, mode: "trace", correct: result.passed, mistake: result.mistakes[0]?.kind })}
            onNext={next}
          />
        ) : (
          <LessonDone
            outcomes={outcomes}
            tomorrow={new Set([...dueTomorrow, ...outcomes.filter(comesBackTomorrow).map((o) => o.item.itemId)]).size}
            waiting={plan.waiting}
            unsaved={unsaved}
            onPractise={practise}
            stage={stage}
          />
        )}
      </main>
      <div className="relative sm:hidden"><TownFoot /></div>
      <div className="relative hidden sm:block"><TownFoot width={340} /></div>
    </div>
  );
}

/** Missed, or taught today. A letter known before it was taught waits longer. */
const comesBackTomorrow = ({ item, missed, isNew }: Outcome) =>
  missed || (isNew && !(item.kind === "kana" && item.tryFirst));

function CurrentStep({ step, again, today, onAnswer, onTrace, onNext }: {
  step: Step;
  again: boolean;
  today: Day;
  onAnswer: (correct: boolean, result?: TraceResult) => void;
  onTrace: (result: TraceResult) => void;
  onNext: () => void;
}) {
  const { type, item } = step;
  if (item.kind === "word") {
    return type === "learn"
      ? <LearnWord word={item} onNext={onNext} />
      : <RecallWord word={item} today={today} onResult={(knew) => { onAnswer(knew); onNext(); }} />;
  }
  if (type === "meet") return <MeetLetter letter={item} onNext={onNext} />;
  if (type === "trace") return <TraceLetter letter={item} again={again} onResult={onTrace} onNext={onNext} />;
  return <WriteLetter letter={item} today={today} isCheck={type === "check"} onResult={onAnswer} onNext={onNext} />;
}

/** "Review 3 of 12", "New letter 1 of 5". */
function label(steps: Step[], index: number, plan: LessonPlan): string {
  const { type, item } = steps[index];
  const place = (list: { itemId: string }[]) => `${list.findIndex((x) => x.itemId === item.itemId) + 1} of ${list.length}`;
  if (plan.reviews.some((r) => r.itemId === item.itemId)) return `Review ${place(plan.reviews)}`;
  if (type === "check") return `Letter ${place(plan.fresh)}`;
  const noun = item.kind === "word" ? "word" : "letter";
  return type === "write" || type === "card" ? `From memory ${place(plan.fresh)}` : `New ${noun} ${place(plan.fresh)}`;
}

/** Tama's train runs from the first question to the station. */
function Squares({ done, total }: { done: number; total: number }) {
  return (
    <div role="progressbar" aria-label="Lesson" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} className="relative h-9 min-w-0 flex-1">
      <span className="absolute inset-x-0 bottom-1 h-1.5 bg-[repeating-linear-gradient(90deg,#C08A5A_0_4px,transparent_4px_10px)]" />
      <span className="absolute inset-x-0 bottom-2 h-[3px] bg-white/80" />
      <span className="absolute bottom-2 left-0 h-[3px] bg-gold" style={{ width: `${(done / total) * 100}%` }} />
      <span className="absolute bottom-[8px] transition-[left] duration-500" style={{ left: `calc(${done / total} * (100% - 97px))` }}><Pixels picture={train()} className="h-[19px]" /></span>
    </div>
  );
}
