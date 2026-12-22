import { localDay } from "@/lib/activity";

export interface StudySessionItem {
  date: Date | string;
  durationMinutes: number;
  level?: string | null;
  activities?: string | null;
  wordsReviewed?: number | null;
  notes?: string | null;
}

export interface CalculatedUserStats {
  streak: number;
  totalStudiedMinutes: number;
  totalSessions: number;
  kanaAttempts: number;
  kanaAnswers: number;
  /** Percent correct, or null when no saved answers say. */
  kanaAccuracy: number | null;
}

function previousDay(day: string) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

/** Days studied in a row, up to today, or up to yesterday if today has not started yet. */
function countStreak(days: Set<string>, today: string) {
  let day = days.has(today) ? today : previousDay(today);
  let streak = 0;
  while (days.has(day)) {
    streak += 1;
    day = previousDay(day);
  }
  return streak;
}

/** Reads `{ score, total }` from a session's notes. Notes can also be free text. */
export function readScore(notes: string | null | undefined): { score: number; total: number } | null {
  try {
    const parsed = JSON.parse(notes ?? "");
    const score = Number(parsed?.score);
    const total = Number(parsed?.total);
    return total > 0 && score >= 0 && score <= total ? { score, total } : null;
  } catch {
    return null;
  }
}

function isKanaSession(session: StudySessionItem) {
  return session.level?.toLowerCase() === "kana" || Boolean(session.activities?.toLowerCase().includes("kana"));
}

/** `tzOffset` is Date.getTimezoneOffset() from the learner's device. */
export function calculateUserStreakAndStats(
  sessions: StudySessionItem[],
  tzOffset = 0,
  now = new Date(),
): CalculatedUserStats {
  const kanaSessions = sessions.filter(isKanaSession);
  const scores = kanaSessions.flatMap((session) => readScore(session.notes) ?? []);
  const answered = scores.reduce((sum, { total }) => sum + total, 0);
  const correct = scores.reduce((sum, { score }) => sum + score, 0);

  return {
    streak: countStreak(new Set(sessions.map((session) => localDay(session.date, tzOffset))), localDay(now, tzOffset)),
    totalStudiedMinutes: sessions.reduce((sum, session) => sum + session.durationMinutes, 0),
    totalSessions: sessions.length,
    kanaAttempts: kanaSessions.length,
    kanaAnswers: kanaSessions.reduce((sum, session) => sum + (session.wordsReviewed ?? 0), 0),
    kanaAccuracy: answered > 0 ? Math.round((correct / answered) * 1000) / 10 : null,
  };
}
