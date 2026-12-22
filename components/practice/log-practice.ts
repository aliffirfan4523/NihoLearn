/** Notes a finished practice round, so the day shows on the Progress calendar. */
export function logPractice({ activity, startedAt, right, total }: { activity: string; startedAt: number; right: number; total: number }) {
  void fetch("/api/sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    keepalive: true,
    body: JSON.stringify({
      durationMinutes: Math.max(1, Math.round((Date.now() - startedAt) / 60_000)),
      level: "mixed",
      activities: [activity],
      notes: JSON.stringify({ mode: activity, score: right, total }),
    }),
  }).catch(() => {
    // The round still counts for the learner. Only the calendar mark is lost.
  });
}
