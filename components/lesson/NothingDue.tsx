import { Tama } from "@/components/street/Tama";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { dayPhrase } from "@/lib/reviews/copy";
import type { Day } from "@/lib/reviews/schedule";

export function NothingDue({ nextDue, today, noun, headingLevel }: {
  nextDue: Day | null;
  today: Day;
  noun: "letters" | "words";
  headingLevel?: "h1" | "h2";
}) {
  return (
    <Notice
      headingLevel={headingLevel}
      picture={<Tama pose="sleep" decorative />}
      title="Nothing is due"
      action={<Button variant="start" href="/lesson?more=1">Learn five {noun}</Button>}
    >
      {nextDue && `Your next review is ${dayPhrase(nextDue, today)}. `}Learn five new {noun}, or stop here.
    </Notice>
  );
}
