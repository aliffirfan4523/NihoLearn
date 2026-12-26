import { addDays, dayStart, localDay } from "@/lib/reviews/schedule";
import type { Clock } from "@/lib/reviews/server";

export interface ComingDay {
  name: string;
  count: number;
}

export const DAYS_AHEAD = 7;

/** The moment after the last day shown, in the learner's own days. */
export const comingEnd = ({ now, offset }: Clock) => dayStart(addDays(localDay(now, offset), DAYS_AHEAD), offset);

/** How many reviews fall due on each of the next seven days. Overdue ones are waiting today. */
export function comingUp(dueAts: Date[], { now, offset }: Clock): ComingDay[] {
  const today = localDay(now, offset);
  const due = dueAts.map((at) => localDay(at, offset));
  return Array.from({ length: DAYS_AHEAD }, (_, i) => {
    const day = addDays(today, i);
    const name = i === 0 ? "Today" : i === 1 ? "Tomorrow" : new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));
    return { name, count: due.filter((d) => (i === 0 ? d <= day : d === day)).length };
  });
}
