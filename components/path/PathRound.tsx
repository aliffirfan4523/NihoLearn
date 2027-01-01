"use client";

import { useState } from "react";
import { Round } from "@/components/practice/Round";
import { Button } from "@/components/ui/Button";
import type { Step } from "@/lib/practice/steps";
import { patience } from "@/lib/patience";

interface Goto {
  href: string;
  label: string;
}

/** A round that belongs to a stage, and saves that it was finished or passed. */
export function PathRound({ steps, userId, stage, part, pass, next, back, play }: {
  steps: Step[];
  userId: string;
  stage: number;
  /** "check", "combined" or the id of a pattern. */
  part: string;
  /** Right answers needed. Left out, finishing is enough. */
  pass?: number;
  /** Where to go once it is passed. */
  next: Goto;
  back: Goto;
  play?: boolean;
}) {
  const [right, setRight] = useState<number | null>(null);
  const [state, setState] = useState<"saving" | "saved" | "failed">("saving");
  const passed = right !== null && right >= (pass ?? 0);

  async function save() {
    setState("saving");
    try {
      const response = await fetch("/api/path", { signal: patience(),
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage, part }),
      });
      setState(response.ok ? "saved" : "failed");
    } catch {
      setState("failed");
    }
  }

  return (
    <Round
      steps={steps}
      userId={userId}
      activity="path"
      play={play}
      onFinish={(count) => {
        setRight(count);
        if (count >= (pass ?? 0)) void save();
      }}
      actions={
        <div className="flex flex-col gap-4">
          <p role="status" className="text-[17px]">
            {!passed && `You need ${pass} right. Practise what you missed, then try again.`}
            {passed && state === "saving" && "Saving…"}
            {passed && state === "saved" && part === "check" && `Stage ${stage} is done.`}
            {passed && state === "failed" && "That did not save. Check your connection and try again."}
          </p>
          <div className="flex flex-wrap gap-3">
            {passed && state === "failed" && <Button onClick={save}>Save again</Button>}
            {passed && state === "saved" && <Button href={next.href}>{next.label}</Button>}
            <Button variant={passed ? "second" : "primary"} href={back.href}>{back.label}</Button>
          </div>
        </div>
      }
    />
  );
}
