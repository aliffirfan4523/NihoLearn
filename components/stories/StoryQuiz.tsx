"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { patience } from "@/lib/patience";
import { tokensText, type Story } from "@/lib/stories/model";
import { useStudyTimer } from "@/lib/use-study-timer";

export function StoryQuiz({ story, next }: { story: Story; next: { id: string; title: string } | null }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const studyMinutes = useStudyTimer();

  const total = story.questions.length;
  const score = story.questions.filter((q, i) => answers[i] === q.correctIndex).length;

  const [unsaved, setUnsaved] = useState(false);

  // Still sent if the learner leaves the story at once. A score that does not arrive is said, or the
  // story would quietly stay unfinished.
  async function save() {
    setUnsaved(false);
    const response = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      signal: patience(),
      body: JSON.stringify({
        durationMinutes: studyMinutes(),
        level: story.level,
        activities: ["reading", "comprehension"],
        notes: JSON.stringify({
          storyId: story.id,
          title: tokensText(story.title),
          score,
          total,
          accuracy: Math.round((score / total) * 100),
        }),
      }),
    }).catch(() => null);
    if (!response?.ok) setUnsaved(true);
  }

  function check() {
    setChecked(true);
    void save();
  }

  return (
    <section aria-labelledby="quiz-title" className="flex max-w-[640px] flex-col gap-6">
      <h2 id="quiz-title" className="font-sign text-[24px]">
        Did you understand it?
      </h2>
      {story.questions.map((q, i) => (
        <fieldset key={i} className="flex flex-col gap-2" disabled={checked}>
          <legend className="pb-2 text-[18px] font-bold">{q.question}</legend>
          {q.options.map((option, j) => (
            <label
              key={j}
              className={`px-key mt-2 flex min-h-13 cursor-pointer items-center gap-3 px-4 pb-1.5 text-[17px] has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-focus ${
                answers[i] === j ? "bg-gold text-cocoa" : "bg-sheet"
              }`}
            >
              <input
                type="radio"
                name={`question-${i}`}
                className="h-5 w-5 accent-cocoa"
                checked={answers[i] === j}
                onChange={() => setAnswers({ ...answers, [i]: j })}
              />
              {option}
            </label>
          ))}
          {checked && (
            <p className={`px slip mt-3 px-4 py-3 text-[16px] ${answers[i] === q.correctIndex ? "bg-gold text-cocoa" : "bg-mark-soft"}`}>
              <strong>
                {answers[i] === q.correctIndex ? "Correct." : `Not quite. The answer is ${q.options[q.correctIndex]}.`}
              </strong>{" "}
              {q.explanation}
            </p>
          )}
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-4">
        {checked ? (
          <Button
            variant="second"
            onClick={() => {
              setAnswers({});
              setChecked(false);
              setUnsaved(false);
            }}
          >
            Answer again
          </Button>
        ) : (
          <Button disabled={Object.keys(answers).length < total} onClick={check}>
            Check answers
          </Button>
        )}
        <p role="status" className="text-[17px] font-bold">
          {checked && `${score} of ${total} correct`}
        </p>
      </div>
      {unsaved && (
        <div className="flex flex-wrap items-center gap-4">
          <p role="alert" className="font-bold text-mark-text">Your score did not save. Check your connection.</p>
          <Button variant="second" onClick={() => void save()}>Save again</Button>
        </div>
      )}
      {checked && next && (
        <Button href={`/stories/${next.id}`} variant="start" className="self-start">
          Next story: {next.title}
        </Button>
      )}
    </section>
  );
}
