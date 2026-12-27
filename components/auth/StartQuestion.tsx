"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { FormError } from "@/components/auth/AuthForm";
import { Ja } from "@/components/path/Ja";
import { BigTama } from "@/components/street/BigTama";
import { ActionBar } from "@/components/ui/ActionBar";
import { useOpenPage } from "@/components/ui/AheadLink";
import { Button } from "@/components/ui/Button";
import { KanaSquare } from "@/components/ui/KanaSquare";
import type { StartingPoint } from "@/lib/reviews/lesson";
import { DAILY_AMOUNTS, PURPOSES, STUDY_WAYS, type Purpose, type StudyWay } from "@/lib/settings";
import { cn } from "@/lib/utils";
import { patience } from "@/lib/patience";

const STARTS: { value: StartingPoint; character: string; title: string; text: string; profile: object }[] = [
  { value: "nothing", character: "あ", title: "Nothing yet", text: "Start with あいうえお", profile: { knowsKana: false, japaneseLevel: "Complete Beginner" } },
  { value: "some", character: "ぬ", title: "Some hiragana", text: "A two-minute check finds your gaps", profile: { knowsKana: false, japaneseLevel: "Some Hiragana" } },
  { value: "all", character: "日", title: "All kana, or more", text: "A short test skips what you know", profile: { knowsKana: true } },
];

const AMOUNT_TEXT: Record<number, { character: string; title: string; text: string }> = {
  5: { character: "五", title: "5 a day", text: "About 5 minutes" },
  10: { character: "十", title: "10 a day", text: "About 10 minutes" },
  15: { character: "百", title: "15 a day", text: "About 15 minutes, and more reviews later" },
};

type Answers = { start: StartingPoint; purpose: Purpose | null; way: StudyWay | null; amount: number };
type Step = "start" | "purpose" | "way" | "amount";
type Choice = { value: string | number; character: string; title: string; text?: string };

const QUESTIONS: Record<Step, string> = {
  start: "What can you read today?",
  purpose: "Why are you learning?",
  way: "How hard do you want it?",
  amount: "How much new a day?",
};

/** The start questions, one to a screen. Also reached again from Settings. */
export function StartQuestion({ current, first }: { current: Answers; first: boolean }) {
  const openPage = useOpenPage();
  const [start, setStart] = useState(current.start);
  const [purpose, setPurpose] = useState<Purpose>(current.purpose ?? "travel");
  const [way, setWay] = useState<StudyWay>(current.way ?? "steady");
  const [amount, setAmount] = useState<number>(DAILY_AMOUNTS.find((a) => a === current.amount) ?? 5);
  const [at, setAt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Someone who reads kana has no kana to take one way or another.
  const steps: Step[] = start === "all" ? ["start", "purpose", "amount"] : ["start", "purpose", "way", "amount"];
  const step = steps[at];
  const last = at === steps.length - 1;

  // Each question is a new screen: start at its top, and let screen readers know.
  useEffect(() => {
    if (!moved.current) return;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [at]);

  function go(to: number) {
    moved.current = true;
    setAt(to);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!last) return go(at + 1);
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/user/customize", { signal: patience(),
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...STARTS.find((c) => c.value === start)!.profile,
          purpose,
          studyWay: start === "all" ? "steady" : way,
          dailyVocabGoal: amount,
        }),
      });
      if (!response.ok) throw new Error(String(response.status));
      openPage(start === "all" ? "/level" : "/lesson");
    } catch {
      setError("Your answers were not saved. Check your connection and try again.");
      setSaving(false);
    }
  }

  const asked: Record<Step, { choices: Choice[]; value: string | number; pick: (value: string | number) => void }> = {
    start: { choices: STARTS, value: start, pick: (v) => setStart(v as StartingPoint) },
    purpose: { choices: PURPOSES.map((p) => ({ value: p.value, character: p.character, title: p.label })), value: purpose, pick: (v) => setPurpose(v as Purpose) },
    way: { choices: STUDY_WAYS.map((w) => ({ value: w.value, character: w.character, title: w.label, text: w.text })), value: way, pick: (v) => setWay(v as StudyWay) },
    amount: { choices: DAILY_AMOUNTS.map((a) => ({ value: a, ...AMOUNT_TEXT[a] })), value: amount, pick: (v) => setAmount(v as number) },
  };
  const { choices, value: chosen, pick } = asked[step];
  // Five choices need the room Tama takes on a short phone.
  const many = choices.length > 3;

  return (
    <form onSubmit={save} className="flex flex-col gap-[18px] max-md:gap-3">
      <div className="flex items-end gap-3 md:flex-col md:items-start md:gap-[18px]">
        <BigTama className={cn("w-[92px] shrink-0 max-md:w-[68px] md:-mb-2 md:w-[132px]", many && "max-md:hidden")} />
        <h1 ref={heading} tabIndex={-1} id="question" className="font-sign text-[26px] leading-[1.1] text-balance outline-none md:text-[44px]">{QUESTIONS[step]}</h1>
      </div>
      <p className="flex min-h-11 items-center justify-between gap-3 text-base text-muted">
        <span>Question {at + 1} of {steps.length}. You can change this later.</span>
        {at > 0 && <Button variant="quiet" onClick={() => go(at - 1)}>Back</Button>}
      </p>
      <div key={step} role="radiogroup" aria-labelledby="question" className="flex flex-col gap-[18px] max-md:gap-2.5">
        {choices.map(({ value, character, title, text }) => (
          <label
            key={value}
            className={cn(
              "px-key flex min-h-21 cursor-pointer items-center gap-4 p-4 pb-5 max-md:min-h-0 max-md:px-3.5 max-md:pt-2 max-md:pb-3.5 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-start",
              many && "max-md:pt-1.5 max-md:pb-3",
              chosen === value ? "bg-gold text-cocoa" : "bg-sheet",
            )}
          >
            <input type="radio" name={step} value={value} checked={chosen === value} onChange={() => pick(value)} className="sr-only" />
            <KanaSquare character={character} label="" className={cn("w-15 shrink-0 max-md:w-11", many && "max-md:w-9")} />
            <span className="flex flex-col gap-0.5">
              <span className="text-lg leading-snug font-black">{title}</span>
              {text && <span className="text-[15px] leading-snug"><Ja>{text}</Ja></span>}
            </span>
          </label>
        ))}
      </div>
      <FormError>{error}</FormError>
      {/* A key of their own, so pressing Next can't go on to press the last button too. */}
      <ActionBar>
        {last
          ? <Button key="done" type="submit" full disabled={saving}>{saving ? "Saving" : start === "all" ? "Choose my level" : `Start my ${first ? "first" : "next"} lesson`}</Button>
          : <Button key="next" type="submit" full>Next</Button>}
      </ActionBar>
    </form>
  );
}
