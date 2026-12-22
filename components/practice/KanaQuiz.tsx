"use client";

import { useState } from "react";
import { Round } from "@/components/practice/Round";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/ui/Segmented";
import { BASIC_ROWS, COMBO_ROWS, DAKUTEN_ROWS } from "@/lib/kana-groups";
import { kanaRound, type KanaAsk, type QuizKana } from "@/lib/practice/kana";
import type { Step } from "@/lib/practice/steps";
import { cn } from "@/lib/utils";

const GROUPS = [
  { name: "Basic rows", rows: BASIC_ROWS },
  { name: "Marked sounds", rows: DAKUTEN_ROWS },
  { name: "Combined sounds", rows: COMBO_ROWS },
];
const ASKS: { label: string; value: KanaAsk }[] = [
  { label: "Read", value: "read" },
  { label: "Find", value: "find" },
  { label: "Listen", value: "listen" },
];
const COUNT = 20;

export function KanaQuiz({ kana, userId }: { kana: QuizKana[]; userId: string }) {
  const [type, setType] = useState("hiragana");
  const [ask, setAsk] = useState<KanaAsk>("read");
  const [rows, setRows] = useState<string[]>(BASIC_ROWS.slice(0, 2));
  const [steps, setSteps] = useState<Step[] | null>(null);

  const letters = kana.filter((k) => k.type === type);
  const picked = letters.filter((k) => rows.includes(k.row));

  if (steps) return <Round steps={steps} userId={userId} activity="kana-quiz" onAgain={() => setSteps(null)} />;

  return (
    <div className="flex max-w-[640px] flex-col gap-6">
      <div className="flex flex-wrap gap-4">
        <Segmented label="Script" options={[{ label: "Hiragana", value: "hiragana" }, { label: "Katakana", value: "katakana" }]} value={type} onChange={setType} />
        <Segmented label="Question" options={ASKS} value={ask} onChange={setAsk} />
      </div>
      {GROUPS.map((group) => {
        const all = group.rows.every((row) => rows.includes(row));
        const others = rows.filter((row) => !group.rows.includes(row));
        return (
          <section key={group.name} className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-sign text-xl leading-tight">{group.name}</h2>
              <button
                type="button"
                aria-label={`${all ? "Clear" : "Pick all"}: ${group.name}`}
                onClick={() => setRows(all ? others : [...others, ...group.rows])}
                className="min-h-11 font-bold text-main underline underline-offset-4"
              >
                {all ? "Clear" : "Pick all"}
              </button>
            </div>
            <div className="flex flex-wrap gap-3.5">
              {group.rows.map((row) => {
                const on = rows.includes(row);
                const first = letters.find((k) => k.row === row && k.romaji === row);
                return (
                  <button
                    key={row}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setRows(on ? rows.filter((r) => r !== row) : [...rows, row])}
                    className={cn("min-h-12 min-w-16 px-key px-3 pb-1 font-bold", on ? "bg-gold text-cocoa" : "bg-sheet")}
                  >
                    <span lang="ja" className="font-kana text-xl font-semibold">
                      {first?.character}
                    </span>{" "}
                    {row}
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
      <ActionBar className="items-start gap-2 max-md:flex-row max-md:items-center max-md:gap-4">
        <Button variant="start" className="min-h-16 px-8 text-xl max-md:min-h-13" disabled={picked.length === 0} onClick={() => setSteps(kanaRound(picked, kana, ask, COUNT))}>
          Start
        </Button>
        <p role="status" className="text-muted">
          {picked.length === 0 ? "Pick at least one row." : `${Math.min(picked.length, COUNT)} questions from ${picked.length} letters.`}
        </p>
      </ActionBar>
    </div>
  );
}
