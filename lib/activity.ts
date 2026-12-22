export interface DayActivity {
  date: string; // YYYY-MM-DD in the learner's time zone
  minutes: number;
}

/** The learner's local calendar day. `tzOffset` is Date.getTimezoneOffset() from their device. */
export function localDay(date: Date | string, tzOffset: number): string {
  return new Date(new Date(date).getTime() - tzOffset * 60_000).toISOString().slice(0, 10);
}

/** Minutes studied on each of the last `weeks` full weeks, oldest first, ending today. */
export function dailyActivity(
  sessions: Array<{ date: Date | string; durationMinutes: number }>,
  { weeks, tzOffset, now = new Date() }: { weeks: number; tzOffset: number; now?: Date }
): DayActivity[] {
  const minutes = new Map<string, number>();
  for (const session of sessions) {
    const day = localDay(session.date, tzOffset);
    minutes.set(day, (minutes.get(day) ?? 0) + session.durationMinutes);
  }

  const today = new Date(`${localDay(now, tzOffset)}T00:00:00Z`);
  // Start on a Sunday, so that every column of the grid is one calendar week.
  const days = (weeks - 1) * 7 + today.getUTCDay() + 1;
  return Array.from({ length: days }, (_, index) => {
    const day = new Date(today);
    day.setUTCDate(day.getUTCDate() - (days - 1 - index));
    const date = day.toISOString().slice(0, 10);
    return { date, minutes: minutes.get(date) ?? 0 };
  });
}
