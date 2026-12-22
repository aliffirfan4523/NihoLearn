import type { DayActivity } from "@/lib/activity";

function shade(minutes: number) {
  if (minutes === 0) return "bg-black/5 dark:bg-white/10";
  if (minutes < 10) return "bg-main/30";
  if (minutes < 20) return "bg-main/60";
  return "bg-main";
}

/** One square per day, one column per week, filled from saved study sessions. */
export function ActivityGrid({ days }: { days: DayActivity[] }) {
  const studied = days.filter((day) => day.minutes > 0);
  const weeks = Math.ceil(days.length / 7);
  const format = (date: string) =>
    new Date(`${date}T00:00:00Z`).toLocaleDateString("en", { day: "numeric", month: "short", timeZone: "UTC" });

  return (
    <figure className="space-y-2">
      <div
        role="img"
        aria-label={`You studied on ${studied.length} of the last ${days.length} days.`}
        className="grid grid-flow-col grid-rows-7 gap-0.5 sm:gap-1"
        style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}
      >
        {days.map((day) => (
          <div
            key={day.date}
            title={`${format(day.date)}: ${day.minutes} min`}
            className={`aspect-square rounded-[2px] ${shade(day.minutes)}`}
          />
        ))}
      </div>
      <figcaption className="flex justify-between text-xs text-muted">
        <span>{format(days[0].date)}</span>
        <span>{studied.length === 0 ? "Days you study will fill in here." : `Days studied: ${studied.length}`}</span>
        <span>Today</span>
      </figcaption>
    </figure>
  );
}
