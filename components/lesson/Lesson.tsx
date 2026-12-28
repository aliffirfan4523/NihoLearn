"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { placeName, useStreetSpot } from "@/lib/street/back";
import { MeetKanji, TraceKanji, WriteKanji } from "@/components/lesson/KanjiSteps";
import { LessonDone, type Outcome } from "@/components/lesson/LessonDone";
import { MeetLetter, TraceLetter, WriteLetter } from "@/components/lesson/LetterSteps";
import { LearnWord, RecallWord } from "@/components/lesson/WordSteps";
import { TownFoot } from "@/components/street/TownScene";
import { Rails } from "@/components/ui/ProgressBar";
import { useOutbox } from "@/components/lesson/useOutbox";
import { ChoiceQuestion } from "@/components/practice/Round";
import { WayQuestion } from "@/components/practice/WayQuestions";
import { Button } from "@/components/ui/Button";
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
  const { save, flush, unsaved } = useOutbox(userId);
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

  // Come from the street, the way out leads back there.
  const spot = useStreetSpot();

  return (
    <div data-play className="flex min-h-dvh flex-col bg-paper text-ink">
      <header className="sticky top-0 z-10 border-b-[3px] border-edge bg-cocoa text-on-cocoa">
        <div className="mx-auto flex max-w-[1040px] items-center gap-5 px-5 py-2.5">
          <Link href={spot?.address ?? "/"} className="-mx-1.5 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center px-1.5 text-base font-bold underline underline-offset-4">{spot ? `\u2190 ${placeName(spot.address) === "the town" ? "Town" : "Street"}` : "Stop"}</Link>
          <Squares done={Math.min(index, steps.length)} total={steps.length} />
          <span className="ml-auto shrink-0 text-base font-bold">{step ? label(steps, index, plan) : "Finished"}</span>
        </div>
      </header>

      <main ref={top} tabIndex={-1} className="mx-auto w-full max-w-[1040px] flex-1 px-5 pt-3 pb-3 outline-none md:pt-12 md:pb-8">
        {step && unsaved && (
          <p role="status" className="mb-5 px bg-sheet px-4 py-3 text-base">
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
            limit={plan.limit}
            unsaved={unsaved}
            onPractise={practise}
            onReviewMore={async () => {
              // The next lesson is made from what the server has, so save first. A full load starts it afresh.
              if ((await flush()) === "saved") window.location.assign("/lesson");
            }}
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
  if (step.drill) return <DrillStep drill={step.drill} onNext={onNext} />;
  if (item.kind === "word") {
    return type === "learn"
      ? <LearnWord word={item} onNext={onNext} />
      : <RecallWord word={item} today={today} onResult={(knew) => { onAnswer(knew); onNext(); }} />;
  }
  if (item.kind === "kanji") {
    if (type === "meet") return <MeetKanji kanji={item} onNext={onNext} />;
    if (type === "trace") return <TraceKanji kanji={item} again={again} onNext={onNext} />;
    return <WriteKanji kanji={item} today={today} onResult={onAnswer} onNext={onNext} />;
  }
  if (type === "meet") return <MeetLetter letter={item} onNext={onNext} />;
  if (type === "trace") return <TraceLetter letter={item} again={again} onResult={onTrace} onNext={onNext} />;
  return <WriteLetter letter={item} today={today} isCheck={type === "check"} onResult={onAnswer} onNext={onNext} />;
}

/** Another way to practise a new letter. The answer is shown and not saved. */
function DrillStep({ drill, onNext }: { drill: NonNullable<Step["drill"]>; onNext: () => void }) {
  const next = <Button full onClick={onNext}>Next</Button>;
  return (
    <div className="mx-auto flex max-w-[560px] flex-col gap-4 pt-2">
      {drill.type === "choice" ? <ChoiceQuestion step={drill} onDone={() => {}} next={next} /> : <WayQuestion step={drill} onDone={() => {}} next={next} />}
    </div>
  );
}

/** "Review 3 of 12", "New letter 1 of 5". */
function label(steps: Step[], index: number, plan: LessonPlan): string {
  const { type, item } = steps[index];
  if (type === "drill") {
    const drills = steps.filter((s) => s.type === "drill");
    return `Practice ${drills.indexOf(steps[index]) + 1} of ${drills.length}`;
  }
  const place = (list: { itemId: string }[]) => `${list.findIndex((x) => x.itemId === item.itemId) + 1} of ${list.length}`;
  if (plan.reviews.some((r) => r.itemId === item.itemId)) return `Review ${place(plan.reviews)}`;
  if (type === "check") return `Letter ${place(plan.fresh)}`;
  const noun = item.kind === "word" ? "word" : item.kind === "kanji" ? "kanji" : "letter";
  return type === "write" || type === "card" ? `From memory ${place(plan.fresh)}` : `New ${noun} ${place(plan.fresh)}`;
}

/** Tama's train runs from the first question to the station. */
function Squares({ done, total }: { done: number; total: number }) {
  return (
    <div role="progressbar" aria-label="Lesson" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} className="relative h-9 min-w-0 flex-1">
      <Rails percent={(done / total) * 100} />
    </div>
  );
}
