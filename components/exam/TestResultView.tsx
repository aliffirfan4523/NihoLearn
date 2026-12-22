"use client";

import { useEffect, useRef } from "react";
import { reviewLine } from "@/components/exam/ExamRound";
import { Script } from "@/components/exam/Script";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { TYPE_NAMES } from "@/lib/exam/about";
import type { Answers, TestResult } from "@/lib/exam/paper";
import type { Exam } from "@/lib/exam/types";

/** How a test went: right answers by section, what to practise and every missed question. */
export function TestResultView({ exam, result, answers, onAgain }: { exam: Exam; result: TestResult; answers: Answers; onAgain: () => void }) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus(), []);
  const { weakest } = result;

  return (
    <section className="flex max-w-[640px] flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 ref={title} tabIndex={-1} className="font-sign text-[28px] leading-tight outline-none">{result.right} of {result.total} right</h2>
        <p>This is not a {exam.name} score. The real test uses a scale that cannot be worked out from right answers.</p>
      </div>
      <div className="px flex flex-col gap-4 bg-sheet p-5">
        {result.sections.map((s) => <ProgressBar key={s.name} label={s.name} value={s.right} total={s.total} />)}
      </div>
      {weakest && (
        <div className="flex flex-col items-start gap-3">
          <p>Your weakest kind of question was <strong>{TYPE_NAMES[weakest.type].toLowerCase()}</strong>, with {weakest.right} of {weakest.total} right.</p>
          <Button variant="start" href={`/practice/exam/${exam.slug}?part=${weakest.part}`}>Practise {exam.parts.find((p) => p.part === weakest.part)!.name.toLowerCase()}</Button>
        </div>
      )}
      {result.missed.length > 0 && (
        <div className="flex flex-col gap-3">
          <h3 className="font-sign text-xl">Questions to look at again</h3>
          <ul className="flex flex-col gap-3">
            {result.missed.map((q) => (
              <li key={q.id} className="px flex flex-col gap-1.5 bg-sheet p-4">
                <p className="font-bold">{q.ask}</p>
                {q.text && <p lang="ja" className="font-kana text-xl font-semibold whitespace-pre-line">{q.text}</p>}
                <p>{answers[q.id] === undefined ? "You did not answer." : <>You chose <span lang="ja">{q.options[answers[q.id]]}</span></>}</p>
                <p>Right answer: {reviewLine(q)}</p>
                <Script question={q} />
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <Button onClick={onAgain}>Take a new test</Button>
        <Button variant="second" href={`/practice/exam?exam=${exam.slug}`}>Back to the exam page</Button>
      </div>
    </section>
  );
}
