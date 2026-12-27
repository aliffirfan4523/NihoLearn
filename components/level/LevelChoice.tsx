"use client";

import { useState, type FormEvent } from "react";
import { FormError } from "@/components/auth/AuthForm";
import { ActionBar } from "@/components/ui/ActionBar";
import { useOpenPage } from "@/components/ui/AheadLink";
import { Button } from "@/components/ui/Button";
import { KanaSquare } from "@/components/ui/KanaSquare";
import { LEVELS, LEVEL_NAMES, type Level } from "@/lib/level";
import { cn } from "@/lib/utils";
import { patience } from "@/lib/patience";

const BEGINNER = { title: "Beginner", text: "Start from あ, no test", character: "あ" };

/** Which level to prove. Choosing "Beginner" needs no test. */
export function LevelChoice({ passed }: { passed: Level | null }) {
  const openPage = useOpenPage();
  const [chosen, setChosen] = useState<Level | "beginner">("kana");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function go(event: FormEvent) {
    event.preventDefault();
    if (chosen !== "beginner") return openPage(`/level?test=${chosen}`);
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/level", { signal: patience(), method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ level: null }) });
      if (!response.ok) throw new Error(String(response.status));
      openPage("/lesson");
    } catch {
      setError("That was not saved. Check your connection and try again.");
      setSaving(false);
    }
  }

  const choices = [{ value: "beginner" as const, ...BEGINNER }, ...LEVELS.map((value) => ({ value, ...LEVEL_NAMES[value] }))];
  return (
    <form onSubmit={go} className="flex flex-col gap-[18px] max-md:gap-3">
      <h1 id="level" className="font-sign text-[26px] leading-[1.1] text-balance md:text-[44px]">Which level are you?</h1>
      <p className="text-base text-muted">
        Pass a test of about 3 minutes and you skip what you already know. Anything you miss goes into your reviews.
        {passed && ` You have passed ${passed === "kana" ? "kana" : passed}.`}
      </p>
      <div role="radiogroup" aria-labelledby="level" className="grid grid-cols-2 gap-3 max-md:gap-2">
        {choices.map(({ value, title, text, character }) => (
          <label
            key={value}
            className={cn(
              "px-key flex min-h-18 cursor-pointer items-center gap-3 p-3 pb-4 max-md:gap-2 max-md:p-2 max-md:pb-3 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-start",
              value === "beginner" && "col-span-2",
              chosen === value ? "bg-gold text-cocoa" : "bg-sheet",
            )}
          >
            <input type="radio" name="level" value={value} checked={chosen === value} onChange={() => setChosen(value)} className="sr-only" />
            <KanaSquare character={character} label="" className="w-11 shrink-0 max-md:w-8" />
            <span className="flex min-w-0 flex-col">
              <span className="leading-snug font-black">{title}</span>
              <span className="text-[13px] leading-snug">{text}</span>
            </span>
          </label>
        ))}
      </div>
      <FormError>{error}</FormError>
      <ActionBar>
        <Button type="submit" full disabled={saving}>
          {chosen === "beginner" ? (saving ? "Saving" : "Start from the beginning") : "Start the test"}
        </Button>
        <Button variant="quiet" href="/">Not now</Button>
      </ActionBar>
    </form>
  );
}
