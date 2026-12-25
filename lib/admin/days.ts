/** The admin page counts days in Malaysia time (UTC+8, no clock changes). */
const OFFSET = 8 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

export const dayOf = (time: number) => new Date(time + OFFSET).toISOString().slice(0, 10);

/** The moment a Malaysian day began, `ago` days before today. */
export const startOfDay = (ago: number, now = Date.now()) => new Date(Math.floor((now + OFFSET) / DAY - ago) * DAY - OFFSET);

/** The last `count` days, oldest first, with 0 for days that have no row. */
export function fillDays(rows: { day: string; count: number }[], count: number, now = Date.now()) {
  const byDay = new Map(rows.map((row) => [row.day, row.count]));
  return Array.from({ length: count }, (_, i) => {
    const day = dayOf(now - (count - 1 - i) * DAY);
    return { day, count: byDay.get(day) ?? 0 };
  });
}
