"use client";

import { useState, type FormEvent } from "react";
import { FormError } from "@/components/auth/AuthForm";
import { Ja } from "@/components/path/Ja";
import { BigTama } from "@/components/street/BigTama";
import { ActionBar } from "@/components/ui/ActionBar";
import { useOpenPage } from "@/components/ui/AheadLink";
import { Button } from "@/components/ui/Button";
import { KanaSquare } from "@/components/ui/KanaSquare";
import type { StartingPoint } from "@/lib/reviews/lesson";
import { cn } from "@/lib/utils";

const CHOICES: { value: StartingPoint; character: string; title: string; text: string; profile: object }[] = [
  { value: "nothing", character: "あ", title: "Nothing yet", text: "Start with あいうえお", profile: { knowsKana: false, japaneseLevel: "Complete Beginner" } },
  { value: "some", character: "ぬ", title: "Some hiragana", text: "A two-minute check finds your gaps", profile: { knowsKana: false, japaneseLevel: "Some Hiragana" } },
  { value: "all", character: "日", title: "All kana", text: "Go straight to N5 words", profile: { knowsKana: true } },
];

export function StartQuestion({ current, first }: { current: StartingPoint; first: boolean }) {
  const openPage = useOpenPage();
  const [choice, setChoice] = useState(current);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/user/customize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(CHOICES.find((c) => c.value === choice)!.profile),
      });
      if (!response.ok) throw new Error(String(response.status));
      openPage("/lesson");
    } catch {
      setError("Your answer was not saved. Check your connection and try again.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-[18px] max-md:gap-3.5">
      <div className="flex items-end gap-3 md:flex-col md:items-start md:gap-[18px]">
        <BigTama className="w-[92px] shrink-0 md:-mb-2 md:w-[132px]" />
        <h1 id="question" className="font-sign text-[26px] leading-[1.1] text-balance md:text-[44px]">What can you read today?</h1>
      </div>
      <p className="text-[17px] leading-relaxed text-muted max-md:text-base max-md:leading-snug">One question, then your {first ? "first" : "next"} lesson. You can change this later.</p>
      <div role="radiogroup" aria-labelledby="question" className="flex flex-col gap-[18px]">
        {CHOICES.map(({ value, character, title, text }) => (
          <label
            key={value}
            className={cn(
              "px-key flex min-h-21 cursor-pointer items-center gap-4 p-4 pb-5 max-md:min-h-0 max-md:px-3.5 max-md:pt-2.5 max-md:pb-4 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-start",
              choice === value ? "bg-gold text-cocoa" : "bg-sheet",
            )}
          >
            <input type="radio" name="start" value={value} checked={choice === value} onChange={() => setChoice(value)} className="sr-only" />
            <KanaSquare character={character} label="" className="w-15 shrink-0 max-md:w-12" />
            <span className="flex flex-col gap-0.5">
              <span className="text-lg leading-snug font-black">{title}</span>
              <span className="text-[15px] leading-snug"><Ja>{text}</Ja></span>
            </span>
          </label>
        ))}
      </div>
      <FormError>{error}</FormError>
      <ActionBar><Button type="submit" full disabled={saving}>{saving ? "Saving" : `Start my ${first ? "first" : "next"} lesson`}</Button></ActionBar>
    </form>
  );
}
