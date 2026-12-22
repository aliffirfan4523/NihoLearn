"use client";

import { useEffect, useRef, useState } from "react";
import { button } from "@/components/stories/styles";
import { newWords, tokensText, type Story } from "@/lib/stories/model";

const NONE: ReadonlySet<string> = new Set();

export function StoryQuiz({ story }: { story: Story }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const openedAt = useRef(0);
  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  const total = story.questions.length;
  const score = story.questions.filter((q, i) => answers[i] === q.correctIndex).length;

  function check() {
    setChecked(true);
    // The record is a bonus: reading still counts for the learner if it fails.
    fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        durationMinutes: Math.min(30, Math.max(1, Math.round((Date.now() - openedAt.current) / 60000))),
        level: story.level,
        activities: ["reading", "comprehension"],
        wordsReviewed: newWords(story, NONE).length,
        notes: JSON.stringify({
          storyId: story.id,
          title: tokensText(story.title),
          score,
          total,
          accuracy: Math.round((score / total) * 100),
        }),
      }),
    }).catch(() => {});
  }

  return (
    <section aria-labelledby="quiz-title" className="flex max-w-[640px] flex-col gap-6">
      <h2 id="quiz-title" className="text-[24px] font-black">
        Did you understand it?
      </h2>
      {story.questions.map((q, i) => (
        <fieldset key={i} className="flex flex-col gap-2" disabled={checked}>
          <legend className="pb-2 text-[18px] font-bold">{q.question}</legend>
          {q.options.map((option, j) => (
            <label
              key={j}
              className={`flex min-h-12 items-center gap-3 border-[1.5px] px-4 text-[17px] ${
                answers[i] === j ? "border-main bg-tint" : "border-line"
              }`}
            >
              <input
                type="radio"
                name={`question-${i}`}
                className="h-5 w-5 accent-main"
                checked={answers[i] === j}
                onChange={() => setAnswers({ ...answers, [i]: j })}
              />
              {option}
            </label>
          ))}
          {checked && (
            <p className="text-[16px]">
              <strong className={answers[i] === q.correctIndex ? "" : "text-mark-text"}>
                {answers[i] === q.correctIndex ? "Correct." : `Not quite. The answer is ${q.options[q.correctIndex]}.`}
              </strong>{" "}
              {q.explanation}
            </p>
          )}
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-4">
        {checked ? (
          <button
            type="button"
            className={button.second}
            onClick={() => {
              setAnswers({});
              setChecked(false);
            }}
          >
            Answer again
          </button>
        ) : (
          <button type="button" className={button.main} disabled={Object.keys(answers).length < total} onClick={check}>
            Check answers
          </button>
        )}
        <p role="status" className="text-[17px] font-bold">
          {checked && `${score} of ${total} correct`}
        </p>
      </div>
    </section>
  );
}
