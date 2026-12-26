"use client";

import { useState } from "react";
import { Round } from "@/components/practice/Round";
import { Button } from "@/components/ui/Button";
import { apartSteps, buildSteps, listenSteps, readSteps, saySteps, WAYS, type KanaWord, type Way } from "@/lib/learn/ways";
import type { QuizKana } from "@/lib/practice/kana";
import type { Step } from "@/lib/practice/steps";
import { cn } from "@/lib/utils";

const WORDS_A_ROUND = 5;

/** Brings the row that was asked for into sight along its line, without moving the page. */
function showInLine(button: HTMLButtonElement | null) {
  const line = button?.parentElement;
  if (line) line.scrollLeft = button.offsetLeft - line.offsetLeft - (line.clientWidth - button.offsetWidth) / 2;
}

/** Pick a row, then any of the six ways. Writing is the lesson's own, which saves; the rest are free practice. */
export function WaysToLearn({ userId, kana, words, script, startRow }: {
  userId: string;
  /** Single letters in chart order. */
  kana: QuizKana[];
  words: KanaWord[];
  script: "hiragana" | "katakana";
  startRow: string;
}) {
  const letters = kana.filter((k) => k.type === script);
  const rows = [...new Set(letters.map((k) => k.row))];
  const [row, setRow] = useState(rows.includes(startRow) ? startRow : rows[0]);
  const [steps, setSteps] = useState<Step[] | null>(null);
  const picked = letters.filter((k) => k.row === row);
  const reached = letters.slice(0, letters.findLastIndex((k) => k.row === row) + 1);

  const make: Record<Exclude<Way, "write">, () => Step[]> = {
    read: () => readSteps(picked),
    listen: () => listenSteps(picked, letters),
    say: () => saySteps(picked),
    apart: () => apartSteps(picked, letters),
    word: () => buildSteps(picked, reached, words, WORDS_A_ROUND),
  };
  // Some rows have no look-alikes, and the first rows spell few words.
  const open = (way: Exclude<Way, "write">) => way === "read" || way === "listen" || way === "say" || make[way]().length > 0;

  if (steps) {
    return (
      <Round
        steps={steps}
        userId={userId}
        activity="ways"
        actions={<Button onClick={() => setSteps(null)}>Try another way</Button>}
      />
    );
  }

  const tile = "flex min-h-24 flex-col items-start justify-center gap-1 px-key bg-sheet px-4 pt-3 pb-4 text-left";
  return (
    <div className="flex max-w-[640px] flex-col gap-6">
      {/* One line on a phone, so the six ways are on the first screen. */}
      <div role="group" aria-label="Row" className="-m-1.5 flex gap-3 overflow-x-auto p-1.5 sm:flex-wrap sm:overflow-visible">
        {rows.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={r === row}
            ref={r === startRow ? showInLine : undefined}
            onClick={() => setRow(r)}
            className={cn("min-h-12 min-w-16 shrink-0 px-key px-3 pb-1 font-kana text-2xl font-semibold", r === row ? "bg-gold text-cocoa" : "bg-sheet")}
            lang="ja"
            aria-label={`${r} row`}
          >
            {letters.find((k) => k.row === r)!.character}
          </button>
        ))}
      </div>
      <p lang="ja" className="font-kana text-[32px] leading-tight font-semibold">{picked.map((k) => k.character).join(" ")}</p>
      <ul className="grid grid-cols-2 gap-4">
        {WAYS.map(({ way, name, detail }) => {
          const body = (
            <>
              <span className="font-sign text-xl leading-tight">{name}</span>
              <span className="text-[15px] leading-snug">{way !== "write" && !open(way) ? "Not for this row yet" : detail}</span>
            </>
          );
          return (
            <li key={way} className="flex">
              {way === "write" ? (
                <a href={`/lesson?row=${row}&script=${script}`} className={cn(tile, "w-full")}>{body}</a>
              ) : (
                <button type="button" disabled={!open(way)} onClick={() => setSteps(make[way]())} className={cn(tile, "w-full disabled:opacity-50")}>
                  {body}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
