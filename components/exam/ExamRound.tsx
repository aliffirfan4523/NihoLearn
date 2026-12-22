"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { QuestionCard } from "@/components/exam/QuestionCard";
import { Script } from "@/components/exam/Script";
import { logPractice } from "@/components/practice/log-practice";
import type { Back } from "@/components/practice/PracticeFrame";
import { RoundSummary } from "@/components/practice/RoundSummary";
import { Verdict } from "@/components/street/TamaAsks";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { markSeen } from "@/lib/exam/saved-test";
import type { ExamQuestion, ExamSlug } from "@/lib/exam/types";
import { useStudyTimer } from "@/lib/use-study-timer";

export interface PracticeQuestion extends ExamQuestion {
  /** The word in the word lists, when the learner has not started it. */
  offer?: { itemId: string; text: string };
  lesson?: { title: string; href: string };
}

/** One missed question as a line to look at again. */
export const reviewLine = (q: ExamQuestion) => `${q.options[q.answer]}. ${q.why}`;

/** Short practice: every answer is explained straight away. */
export function ExamRound({ questions, exam, userId, activity, back }: { questions: PracticeQuestion[]; exam: ExamSlug; userId: string; activity: string; back: Back }) {
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const minutes = useStudyTimer();
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: "start" });
  }, [index]);

  const question = questions[index];
  if (!question) {
    const missed = questions.filter((q, i) => picks[i] !== q.answer);
    return (
      <RoundSummary right={questions.length - missed.length} total={questions.length} toReview={missed.map(reviewLine)} toAdd={missed.flatMap((q) => q.offer ?? [])} back={back} />
    );
  }

  const picked = picks[index];
  const answered = picked !== undefined;

  function pick(option: number) {
    const next = [...picks, option];
    setPicks(next);
    markSeen(window.localStorage, userId, exam, [question.id]);
    if (next.length === questions.length) logPractice({ activity, minutes: minutes(), right: next.filter((p, i) => p === questions[i].answer).length, total: next.length });
  }

  return (
    <div ref={top} data-play className="flex max-w-[640px] scroll-mt-3 flex-col gap-6 playing:scroll-mt-16 playing:gap-2.5">
      <ProgressBar ride label="Question" value={index + 1} total={questions.length} />
      <QuestionCard question={question} picked={picked} reveal={answered} onPick={pick}>
        <ActionBar className="playing:gap-2.5">
          <Verdict right={answered ? picked === question.answer : null}>
            <strong>{picked === question.answer ? "Right." : "Not this one."}</strong> {question.why}
            {question.lesson && <> <Link href={question.lesson.href} className="font-bold underline underline-offset-4">See the lesson on <span lang="ja">{question.lesson.title}</span></Link></>}
          </Verdict>
          {answered && <Button full onClick={() => setIndex(index + 1)}>{index + 1 === questions.length ? "See how it went" : "Next"}</Button>}
        </ActionBar>
        {answered && <Script question={question} />}
      </QuestionCard>
    </div>
  );
}
