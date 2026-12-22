"use client";

import { useEffect, useMemo, useState } from "react";
import { QuestionCard } from "@/components/exam/QuestionCard";
import { resetPlays } from "@/components/exam/Recording";
import { TestResultView } from "@/components/exam/TestResultView";
import { logPractice } from "@/components/practice/log-practice";
import { StartPanel } from "@/components/practice/StartPanel";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { countOf, minutesOf } from "@/lib/exam/about";
import { drawTest, resultOf, sectionQuestions } from "@/lib/exam/paper";
import { markSeen, newTest, readSeen, readTest, saveTest, startSection, type SavedTest } from "@/lib/exam/saved-test";
import type { Exam } from "@/lib/exam/types";

/** A timed test. It is kept on this device, so a closed page can be opened again. The clock keeps running. */
export function ExamTest({ exam, userId }: { exam: Exam; userId: string }) {
  // Null until the saved test has been read, which only the browser can do.
  const [test, setTest] = useState<SavedTest | "none" | null>(null);
  const [now, setNow] = useState(0);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- storage does not exist on the server
    setTest(readTest(window.localStorage, userId, exam) ?? "none");
    setNow(Date.now());
  }, [exam, userId]);

  function update(next: SavedTest) {
    setNow(Date.now());
    saveTest(window.localStorage, userId, exam, next);
    setTest(next);
  }

  function start() {
    const paper = drawTest(exam, readSeen(window.localStorage, userId, exam.slug));
    markSeen(window.localStorage, userId, exam.slug, paper.flat());
    resetPlays();
    update(startSection(exam, newTest(paper)));
  }

  const running = test && test !== "none" && test.endsAt !== undefined && !test.done ? test : null;
  const secondsLeft = running ? Math.max(0, Math.ceil((running.endsAt! - now) / 1000)) : 0;

  function finishSection(current: SavedTest, outOfTime = false) {
    setAsking(false);
    const last = current.section + 1 >= exam.sections.length;
    // With one clock for the whole test, running out ends all of it.
    if (last || (outOfTime && exam.totalMinutes)) {
      const { right, total, sections } = resultOf(exam, current.paper, current.answers);
      const minutes = Math.max(1, Math.round((Math.min(Date.now(), current.endsAt!) - current.startedAt) / 60_000));
      logPractice({ activity: `exam-${exam.slug}`, minutes: Math.min(minutes, minutesOf(exam)), right, total, sections });
      update({ ...current, done: true });
      return;
    }
    const next = { ...current, section: current.section + 1, index: 0, endsAt: exam.totalMinutes ? current.endsAt : undefined };
    update(next);
    window.scrollTo(0, 0);
  }

  // The clock. It also ends the section when the time is up.
  useEffect(() => {
    const ticking = setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (running && time >= running.endsAt!) finishSection(running, true);
    }, 1000);
    return () => clearInterval(ticking);
  });

  const questions = useMemo(() => (test && test !== "none" ? sectionQuestions(exam, test.paper, test.section) : []), [exam, test]);

  if (test === null) return <p role="status">Loading your test</p>;

  if (test === "none") {
    return (
      <StartPanel>
        <p className="text-lg font-bold">{countOf(exam)} questions in {minutesOf(exam)} minutes. No help until the end.</p>
        <Button onClick={start}>Start the test</Button>
      </StartPanel>
    );
  }

  if (test.done) {
    return (
      <TestResultView
        exam={exam}
        result={resultOf(exam, test.paper, test.answers)}
        answers={test.answers}
        onAgain={() => { window.localStorage.removeItem(`exam-test:${userId}:${exam.slug}`); setTest("none"); window.scrollTo(0, 0); }}
      />
    );
  }

  const section = exam.sections[test.section];
  if (test.endsAt === undefined) {
    return (
      <StartPanel>
        <h2 className="font-sign text-2xl leading-tight">Next: {section.name}</h2>
        <p className="text-lg font-bold">{questions.length} questions in {section.minutes} minutes. You can take a break first. The clock starts when you do.</p>
        <Button onClick={() => update(startSection(exam, test))}>Start {section.name.toLowerCase()}</Button>
      </StartPanel>
    );
  }

  const question = questions[Math.min(test.index, questions.length - 1)];
  const listening = question.part === "listening";
  const lastQuestion = test.index + 1 >= questions.length;
  const open = questions.filter((q) => test.answers[q.id] === undefined).length;
  const go = (index: number) => update({ ...test, index });

  if (asking) {
    return (
      <section data-play className="flex max-w-[560px] flex-col gap-5">
        <h2 className="font-sign text-2xl leading-tight">Finish {section.name.toLowerCase()}?</h2>
        <p>{open === 0 ? "You have answered every question." : `${open} ${open === 1 ? "question has" : "questions have"} no answer yet.`} You cannot come back to this section.</p>
        <ActionBar>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => finishSection(test)}>Finish the section</Button>
            <Button variant="second" onClick={() => setAsking(false)}>Go back</Button>
          </div>
        </ActionBar>
      </section>
    );
  }

  return (
    <div data-play className="flex max-w-[640px] flex-col gap-5 playing:gap-2.5">
      <div className="flex items-center justify-between gap-4 font-bold">
        <p>{section.name}, {test.index + 1} of {questions.length}</p>
        <p role="timer" className="px bg-gold px-3 py-1 text-cocoa tabular-nums">{clock(secondsLeft)}</p>
      </div>
      <QuestionCard question={question} picked={test.answers[question.id]} reveal={false} plays={exam.plays} onPick={(option) => update({ ...test, answers: { ...test.answers, [question.id]: option } })}>
        <ActionBar>
          <div className="flex gap-3 [&>*]:flex-1">
            {/* As in the real tests, a recording cannot be gone back to. */}
            {!listening && <Button variant="second" disabled={test.index === 0} onClick={() => go(test.index - 1)}>Back</Button>}
            <Button onClick={() => (lastQuestion ? setAsking(true) : go(test.index + 1))}>{lastQuestion ? "Finish" : "Next"}</Button>
          </div>
        </ActionBar>
      </QuestionCard>
    </div>
  );
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
