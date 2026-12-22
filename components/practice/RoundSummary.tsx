"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { RedCircle } from "@/components/ui/Marks";

/** The end of a round: how many were right, what to look at again. */
export function RoundSummary({ right, total, toReview, onAgain }: {
  right: number;
  total: number;
  /** What was missed, each as one line. */
  toReview: string[];
  /** Starts again in the page. Without it, a new round is loaded. */
  onAgain?: () => void;
}) {
  const router = useRouter();
  const [loading, startLoading] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <section className="flex max-w-[560px] flex-col gap-5">
      <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold outline-none">
        {right} of {total} right
      </h2>
      {right > 0 && (
        <div aria-hidden className="flex flex-wrap gap-2">
          {Array.from({ length: Math.min(right, 30) }, (_, i) => (
            <RedCircle key={i} label="" animate className="size-8" />
          ))}
        </div>
      )}
      {toReview.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-lg font-bold">Look at these again</h3>
          <ul className="border-b-[1.5px] border-line">
            {toReview.map((line, i) => (
              <li key={i} className="border-t-[1.5px] border-line py-2.5">
                {line}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <Button disabled={loading} onClick={onAgain ?? (() => startLoading(() => router.refresh()))}>
          {loading ? "Loading" : "Go again"}
        </Button>
        <Button variant="second" href="/practice">
          Back to practice
        </Button>
      </div>
    </section>
  );
}
