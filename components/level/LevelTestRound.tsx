"use client";

import { useState } from "react";
import { FormError } from "@/components/auth/AuthForm";
import { Round } from "@/components/practice/Round";
import { BigTama } from "@/components/street/BigTama";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { levelBelow, type Level } from "@/lib/level";
import type { LevelTest, TestAnswer, TestResult } from "@/lib/level-test";
import { patience } from "@/lib/patience";

/** The questions, then what they showed. */
export function LevelTestRound({ target, test, userId }: { target: Level; test: LevelTest; userId: string }) {
  const [answers, setAnswers] = useState<TestAnswer[] | null>(null);
  const [result, setResult] = useState<TestResult | null>(null);
  const [error, setError] = useState("");
  const name = target === "kana" ? "kana" : target;

  async function save(done: TestAnswer[]) {
    setAnswers(done);
    setError("");
    try {
      const response = await fetch("/api/level", { signal: patience(),
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level: target, answers: done }),
      });
      if (!response.ok) throw new Error(String(response.status));
      setResult((await response.json()).data);
    } catch {
      setError("Your result was not saved. Check your connection and try again.");
    }
  }

  const marking = result ? (
    <Result target={target} result={result} />
  ) : (
    <div className="flex flex-col gap-4">
      <p role="status">{error ? "" : "Marking your test"}</p>
      <FormError>{error}</FormError>
      {error && answers && <Button full onClick={() => save(answers)}>Try again</Button>}
    </div>
  );
  return (
    <div className="flex flex-col gap-4">
      {!result && (
        <div className="flex min-h-11 items-center justify-between gap-3">
          <h1 className="font-sign text-xl">Skip test: {name}</h1>
          <Button variant="quiet" href="/level">Stop</Button>
        </div>
      )}
      <Round
        steps={test.steps}
        userId={userId}
        activity="Skip test"
        ending={marking}
        onFinish={(_, results) => void save(test.items.map((item, i) => ({ ...item, correct: results[i] })))}
      />
    </div>
  );
}

function Result({ target, result }: { target: Level; result: TestResult }) {
  const passed = result.kana && result.level !== false;
  const below = levelBelow(target);
  const count = result.missed.length;
  const missed = count === 1 ? "The one you missed is now in your reviews." : `The ${count} you missed are now in your reviews.`;
  const title = passed ? `You passed ${target === "kana" ? "kana" : target}` : result.kana ? `Kana passed, ${target} not yet` : "Not yet, and that is fine";
  const text = passed
    ? `Your lessons now skip what you know. ${count ? missed : "You missed nothing."}`
    : result.kana
      ? `Your lessons now skip the kana. ${count ? missed : ""}`
      : "Nothing was changed. Start with the lessons, or take the test again later.";
  return (
    <div className="flex flex-col gap-4">
      <BigTama className="w-[92px] md:w-[132px]" />
      <h1 className="font-sign text-[30px] leading-[1.1] text-balance md:text-[44px]" tabIndex={-1} ref={(node) => node?.focus()}>{title}</h1>
      <p className="text-[17px]">{text}</p>
      <ActionBar>
        <Button full href="/lesson">Go to my lesson</Button>
        {!passed && below && result.kana && <Button variant="second" full href={`/level?test=${below}`}>Try {below === "kana" ? "kana" : below} instead</Button>}
        {!result.kana && <Button variant="second" full href="/level">Choose again</Button>}
      </ActionBar>
    </div>
  );
}
