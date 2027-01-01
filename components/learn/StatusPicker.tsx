"use client";

import { useRef, useState } from "react";
import { Segmented } from "@/components/ui/Segmented";
import type { Marked } from "@/lib/learn/status";
import { cn } from "@/lib/utils";
import { patience } from "@/lib/patience";

const OPTIONS: { label: string; value: Marked }[] = [
  { label: "Not started", value: "unlearned" },
  { label: "Learning", value: "reviewing" },
  { label: "Known", value: "mastered" },
];

export type MarkTarget = { kind: "kanji" | "vocab" | "grammar"; id: string; level: string };

const ID_FIELD = { kanji: "kanjiId", vocab: "wordId", grammar: "grammarId" };

/** Lets the learner say how well they know something. Goes back if saving fails. */
export function StatusPicker({ target, name, initial, compact = false, onChange }: { target: MarkTarget; name: string; initial: Marked; compact?: boolean; /** Also called with the old value when saving fails. */ onChange?: (value: Marked) => void }) {
  const [value, setValue] = useState(initial);
  const [failed, setFailed] = useState(false);

  // Saves go one at a time, so two quick choices can't arrive in the wrong order.
  const saved = useRef(initial);
  const latest = useRef(initial);
  const queue = useRef(Promise.resolve());

  function pick(next: Marked) {
    latest.current = next;
    setValue(next);
    onChange?.(next);
    setFailed(false);
    queue.current = queue.current.then(() => save(next));
  }

  async function save(next: Marked) {
    // Another choice came after this one.
    if (latest.current !== next) return;
    try {
      const response = await fetch(`/api/${target.kind}`, { signal: patience(),
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [ID_FIELD[target.kind]]: target.id, level: target.level, status: next }),
      });
      if (!response.ok) throw new Error(`Saving failed with ${response.status}`);
      saved.current = next;
    } catch {
      if (latest.current !== next) return;
      latest.current = saved.current;
      setValue(saved.current);
      onChange?.(saved.current);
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
            "min-h-11 px-field bg-sheet px-2.5 font-medium max-sm:w-[7.25rem] max-sm:px-1 max-sm:text-[14px]",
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
