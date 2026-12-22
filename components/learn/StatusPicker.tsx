"use client";

import { useState } from "react";
import { Segmented } from "@/components/ui/Segmented";
import type { Marked } from "@/lib/learn/status";
import { cn } from "@/lib/utils";

const OPTIONS: { label: string; value: Marked }[] = [
  { label: "Not started", value: "unlearned" },
  { label: "Learning", value: "reviewing" },
  { label: "Known", value: "mastered" },
];

export type MarkTarget = { kind: "kanji" | "vocab" | "grammar"; id: string; level: string };

const ID_FIELD = { kanji: "kanjiId", vocab: "wordId", grammar: "grammarId" };

/** Lets the learner say how well they know something. Goes back if saving fails. */
export function StatusPicker({ target, name, initial, compact = false }: { target: MarkTarget; name: string; initial: Marked; compact?: boolean }) {
  const [value, setValue] = useState(initial);
  const [failed, setFailed] = useState(false);

  async function pick(next: Marked) {
    const before = value;
    setValue(next);
    setFailed(false);
    try {
      const response = await fetch(`/api/${target.kind}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [ID_FIELD[target.kind]]: target.id, level: target.level, status: next }),
      });
      if (!response.ok) throw new Error(`Saving failed with ${response.status}`);
    } catch {
      setValue(before);
      setFailed(true);
    }
  }

  const label = `How well do you know ${name}?`;
  return (
    <div>
      {compact ? (
        <select
          aria-label={label}
          value={value}
          onChange={(event) => pick(event.target.value as Marked)}
          className={cn(
            "min-h-11 rounded-md border-[1.5px] border-line bg-paper px-2.5 font-medium",
            value === "reviewing" && "bg-start-soft",
          )}
        >
          {OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <Segmented label={label} options={OPTIONS} value={value} onChange={pick} />
      )}
      <p role="status" className="text-mark-text">
        {failed && "That did not save. Check your connection and try again."}
      </p>
    </div>
  );
}
