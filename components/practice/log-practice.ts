/** Notes a finished practice round, so the day shows on the Progress calendar. */
export function logPractice({ activity, minutes, right, total, sections }: { activity: string; minutes: number; right?: number; total: number; /** Parts of a test, each with its own count. */ sections?: { name: string; right: number; total: number }[] }) {
  void fetch("/api/sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    keepalive: true,
    body: JSON.stringify({
      durationMinutes: minutes,
      level: "mixed",
      activities: [activity],
      notes: JSON.stringify({ mode: activity, score: right, total, sections }),
    }),
  }).catch(() => {
    // The round still counts for the learner. Only the calendar mark is lost.
  });
}
