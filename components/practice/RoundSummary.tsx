"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import type { Unsaved } from "@/components/lesson/useOutbox";
import { Ja } from "@/components/path/Ja";
import { DRILLS, type Back } from "@/components/practice/PracticeFrame";
import { BigTama } from "@/components/street/BigTama";
import { Fireworks } from "@/components/street/Fireworks";
import { Rays } from "@/components/practice/Stall";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { RedCircle } from "@/components/ui/Marks";
import { patience } from "@/lib/patience";

/** The end of a round: how many were right, what to look at again. */
export function RoundSummary({ right, total, toReview, toAdd = [], onAgain, onRetry, back = DRILLS, actions, heading, best, reviewTitle = "Look at these again", unsaved }: {
  right: number;
  total: number;
  /** What was missed, each as one line. */
  toReview: string[];
  /** Missed words the learner has not started yet. */
  toAdd?: { itemId: string; text: string }[];
  /** Starts again in the page. Without it, a new round is loaded. */
  onAgain?: () => void;
  /** Asks only what was missed, one more time. */
  onRetry?: () => void;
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
  /** Why answers from this round are still waiting to be saved. */
  unsaved?: Unsaved;
}) {
  const router = useRouter();
  const [loading, startLoading] = useTransition();
  const title = useRef<HTMLHeadingElement>(null);
  const top = useRef<HTMLElement>(null);
  // The score comes into view whole, not half under the buttons of a small phone.
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "start" });
  }, []);
  const good = right > 0 && right * 2 >= total;
  // A new round comes from the server. Asking without a connection would swap the result for the offline page.
  const [noLine, setNoLine] = useState(false);
  const again = () => {
    if (!navigator.onLine) return setNoLine(true);
    setNoLine(false);
    startLoading(() => router.refresh());
  };

  return (
    <section ref={top} className="flex max-w-[560px] scroll-mt-3 flex-col gap-5">
      <div className="px relative overflow-hidden bg-gold px-5 pt-8 text-cocoa">
        <Rays x={26} y={10} />
        {good && <Fireworks />}
        <div className="relative flex items-end gap-3">
          <div className="min-w-0 flex-1 self-center pb-7">
            <h2 ref={title} tabIndex={-1} className="font-sign text-[28px] leading-[1.1] text-balance outline-none sm:text-[34px]">
              <Ja>{heading ?? `${right} of ${total} right`}</Ja>
            </h2>
            {best && <p className="mt-2 text-[17px] font-bold">{best}</p>}
          </div>
          <div className={good ? "tama-jump" : undefined}><BigTama pose={good ? "happy" : "look"} className="-mr-2 w-[132px] sm:w-[170px]" /></div>
        </div>
      </div>
      {right > 0 && (
        <div aria-hidden className="flex flex-wrap gap-2">
          {Array.from({ length: Math.min(right, 30) }, (_, i) => (
            <RedCircle key={i} label="" animate className="size-8" />
          ))}
        </div>
      )}
      {toReview.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="font-sign text-xl">{reviewTitle}</h3>
          {onRetry && (
            <Button variant="second" className="self-start" onClick={onRetry}>
              Try these again now
            </Button>
          )}
          <ul className="board">
            {toReview.map((line, i) => (
              <li key={i} className="py-2.5">
                <Ja>{line}</Ja>
              </li>
            ))}
          </ul>
        </div>
      )}
      {toAdd.length > 0 && <AddToLessons words={toAdd} />}
      {/* Offline has its own notice over every page. */}
      {unsaved === "server" && <p role="status" className="px bg-sheet p-4">We can't reach our server. Your answers are kept on this device and will be sent again.</p>}
      {noLine && <p role="alert">You are offline. A new round needs a connection.</p>}
      <ActionBar>{actions ?? <div className="flex flex-wrap gap-3 max-sm:[&>*]:flex-1 max-sm:[&>*]:px-3">
        <Button disabled={loading} onClick={onAgain ?? again}>
          {loading ? "Loading" : "Go again"}
        </Button>
        <Button variant="second" href={back.href}>
          {back.label}
        </Button>
      </div>}</ActionBar>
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
          fetch("/api/reviews", { signal: patience(), method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "word", itemId }) }),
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
