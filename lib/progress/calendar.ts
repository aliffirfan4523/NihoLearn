import { addDays, type Day } from "@/lib/reviews/schedule";

/** A calendar month as "2026-12". */
export type Month = string;

export const monthOf = (day: Day): Month => day.slice(0, 7);

/** The month asked for, if it is a real one and not in the future. */
export function readMonth(asked: unknown, today: Day): Month {
  const valid = typeof asked === "string" && /^20\d\d-(0[1-9]|1[0-2])$/.test(asked) && asked <= monthOf(today);
  return valid ? asked : monthOf(today);
}

export const monthBefore = (month: Month): Month => monthOf(addDays(`${month}-01`, -1));
export const monthAfter = (month: Month): Month => monthOf(addDays(`${month}-01`, 31));

/** Every day of the month, and how many places to skip before it in a week that starts on Monday. */
export function monthGrid(month: Month): { days: Day[]; skip: number } {
  const first: Day = `${month}-01`;
  const days: Day[] = [];
  for (let day = first; monthOf(day) === month; day = addDays(day, 1)) days.push(day);
  return { days, skip: (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7 };
}

export const monthName = (month: Month, today: Day) =>
  new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: month.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00Z`));
