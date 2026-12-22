"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { DRILLS, type Back } from "@/components/practice/PracticeFrame";
import { Button } from "@/components/ui/Button";
import { RedCircle } from "@/components/ui/Marks";

/** The end of a round: how many were right, what to look at again. */
export function RoundSummary({ right, total, toReview, toAdd = [], onAgain, back = DRILLS, actions, heading, best, reviewTitle = "Look at these again" }: {
  right: number;
  total: number;
  /** What was missed, each as one line. */
  toReview: string[];
  /** Missed words the learner has not started yet. */
  toAdd?: { itemId: string; text: string }[];
  /** Starts again in the page. Without it, a new round is loaded. */
  onAgain?: () => void;
  /** Where the second button leads. */
  back?: Back;
  /** Says how it went, when "3 of 5 right" does not fit the game. */
  heading?: string;
  /** The learner's own best, for games that keep one. */
  best?: string;
  /** Above the lines in toReview. */
  reviewTitle?: string;
  /** Replaces the two buttons at the end. */
  actions?: ReactNode;
}) {
  const router = useRouter();
  const [loading, startLoading] = useTransition();
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus(), []);

  return (
    <section className="flex max-w-[560px] flex-col gap-5">
      <h2 ref={title} tabIndex={-1} className="text-2xl font-bold outline-none">
        {heading ?? `${right} of ${total} right`}
      </h2>
      {best && <p className="text-[17px]">{best}</p>}
      {right > 0 && (
        <div aria-hidden className="flex flex-wrap gap-2">
          {Array.from({ length: Math.min(right, 30) }, (_, i) => (
            <RedCircle key={i} label="" animate className="size-8" />
          ))}
        </div>
      )}
      {toReview.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-lg font-bold">{reviewTitle}</h3>
          <ul className="border-b-[1.5px] border-line">
            {toReview.map((line, i) => (
              <li key={i} className="border-t-[1.5px] border-line py-2.5">
                {line}
              </li>
            ))}
          </ul>
        </div>
      )}
      {toAdd.length > 0 && <AddToLessons words={toAdd} />}
      {actions ?? <div className="flex flex-wrap gap-3">
        <Button disabled={loading} onClick={onAgain ?? (() => startLoading(() => router.refresh()))}>
          {loading ? "Loading" : "Go again"}
        </Button>
        <Button variant="second" href={back.href}>
          {back.label}
        </Button>
      </div>}
    </section>
  );
}

function AddToLessons({ words }: { words: { itemId: string; text: string }[] }) {
  const [state, setState] = useState<"ready" | "saving" | "added" | "failed">("ready");

  async function add() {
    setState("saving");
    try {
      const responses = await Promise.all(
        words.map(({ itemId }) =>
          fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "word", itemId }) }),
        ),
      );
      setState(responses.every((response) => response.ok) ? "added" : "failed");
    } catch {
      setState("failed");
    }
  }

  const count = words.length === 1 ? "the word" : `the ${words.length} words`;
  return (
    <div className="flex flex-col items-start gap-2">
      {state !== "added" && (
        <Button variant="second" disabled={state === "saving"} onClick={add}>
          {state === "saving" ? "Adding" : `Add ${count} you missed to your lessons`}
        </Button>
      )}
      <p role="status">
        {state === "added" && "Added. They will come up in your daily lesson."}
        {state === "failed" && "That did not save. Check your connection and try again."}
      </p>
    </div>
  );
}
