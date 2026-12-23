import { addDays, type Day } from "@/lib/reviews/schedule";

/** How many answers were given on each day studied. A day with only a finished practice round has 0. */
export type Activity = ReadonlyMap<Day, number>;

/** Days studied one after another. The run still stands while today has no answers yet. */
export function runs(activity: Activity, today: Day): { current: number; longest: number } {
  let longest = 0;
  for (const day of activity.keys()) {
    if (activity.has(addDays(day, -1))) continue;
    let length = 1;
    while (activity.has(addDays(day, length))) length++;
    longest = Math.max(longest, length);
  }
  let current = 0;
  const last = activity.has(today) ? today : addDays(today, -1);
  while (activity.has(addDays(last, -current))) current++;
  return { current, longest };
}

/** The last weeks up to today, each from Monday. The newest one stops at today. */
export function lastWeeks(today: Day, count: number): Day[][] {
  const sinceMonday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7;
  const first = addDays(today, -sinceMonday - 7 * (count - 1));
  return Array.from({ length: count }, (_, week) =>
    Array.from({ length: 7 }, (_, i) => addDays(first, week * 7 + i)).filter((day) => day <= today),
  );
}

export type Shade = 0 | 1 | 2 | 3;
/** Fewest answers for the second and the third shade. */
export const SHADES = [10, 30] as const;

export function shadeOf(answers: number | undefined): Shade {
  if (answers === undefined) return 0;
  return (1 + SHADES.filter((from) => answers >= from).length) as Shade;
}
