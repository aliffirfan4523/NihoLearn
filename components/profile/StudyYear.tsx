import { SHADES, lastWeeks, shadeOf, type Activity, type Shade } from "@/lib/profile/activity";
import { longDate, plural } from "@/lib/reviews/copy";
import type { Day } from "@/lib/reviews/schedule";
import { cn } from "@/lib/utils";

const WEEKS = 53;
const FILL: Record<Shade, string> = { 0: "bg-tint", 1: "bg-shade-1", 2: "bg-shade-2", 3: "bg-shade-3" };
const LEGEND: [Shade, string][] = [[1, `under ${SHADES[0]}`], [2, `${SHADES[0]} to ${SHADES[1] - 1}`], [3, `${SHADES[1]} or more`]];

/** Narrow screens show the newest weeks only: about four months on a phone, eight on a tablet. */
const shownFrom = (weeksAgo: number) => (weeksAgo < 18 ? "" : weeksAgo < 36 ? "hidden sm:flex" : "hidden xl:flex");
const month = (day: Day) => new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));

/** A square for every day, darker with more answers. */
export function StudyYear({ activity, today }: { activity: Activity; today: Day }) {
  const weeks = lastWeeks(today, WEEKS);
  const studied = weeks.flat().filter((day) => activity.has(day)).length;
  return (
    <div className="px flex flex-col gap-4 bg-sheet p-4 lg:p-6">
      <div role="img" aria-label={`Studied on ${plural(studied, "day")} in the last year.`} className="flex gap-[3px] pt-6">
        {weeks.map((week, i) => {
          const monthStart = week.find((day) => day.endsWith("-01"));
          return (
            <div key={week[0]} className={cn("relative flex min-w-0 flex-1 flex-col gap-[3px]", shownFrom(WEEKS - 1 - i))}>
              {monthStart && <span className="absolute -top-6 left-0 text-[13px] leading-5 font-bold">{month(monthStart)}</span>}
              {week.map((day) => (
                <span key={day} title={`${longDate(day)}: ${dayText(activity.get(day))}`} className={cn("aspect-square", FILL[shadeOf(activity.get(day))])} />
              ))}
            </div>
          );
        })}
      </div>
      <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px]">
        <li>Answers a day:</li>
        {LEGEND.map(([shade, text]) => (
          <li key={shade} className="flex items-center gap-1.5"><span aria-hidden className={cn("size-4", FILL[shade])} />{text}</li>
        ))}
      </ul>
    </div>
  );
}

function dayText(answers: number | undefined) {
  if (answers === undefined) return "a day off";
  return answers === 0 ? "a practice round" : plural(answers, "answer");
}
