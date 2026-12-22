import { sectionQuestions, type Answers, type Paper, type Seen } from "@/lib/exam/paper";
import type { Exam } from "@/lib/exam/types";

/** A test on this device, under way or finished. */
export interface SavedTest {
  paper: Paper;
  answers: Answers;
  section: number;
  /** The question being shown, in this section. */
  index: number;
  startedAt: number;
  /** When the section, or a test with one clock, is over. Left out between sections. */
  endsAt?: number;
  done?: boolean;
}

const keyOf = (userId: string, exam: Exam) => `exam-test:${userId}:${exam.slug}`;

export const newTest = (paper: Paper, now = Date.now()): SavedTest => ({ paper, answers: {}, section: 0, index: 0, startedAt: now });

/** Starts the clock of the current section. */
export function startSection(exam: Exam, test: SavedTest, now = Date.now()): SavedTest {
  const minutes = exam.totalMinutes ?? exam.sections[test.section].minutes!;
  return { ...test, endsAt: now + minutes * 60_000 };
}

export function saveTest(storage: Storage, userId: string, exam: Exam, test: SavedTest) {
  try {
    storage.setItem(keyOf(userId, exam), JSON.stringify(test));
  } catch {
    // Full or blocked storage: the test goes on, but a closed page cannot bring it back.
  }
}

/** The saved test, unless it is damaged or its questions have changed since. */
export function readTest(storage: Storage, userId: string, exam: Exam): SavedTest | null {
  try {
    const test = JSON.parse(storage.getItem(keyOf(userId, exam)) ?? "null") as SavedTest | null;
    if (!test || !test.answers || !(test.section in exam.sections)) return null;
    const whole = exam.sections.every((_, i) => test.paper[i]?.length > 0 && sectionQuestions(exam, test.paper, i).length === test.paper[i].length);
    return whole ? test : null;
  } catch {
    return null;
  }
}

const seenKey = (userId: string, exam: string) => `exam-seen:${userId}:${exam}`;

/** Which questions this learner has had on this device, in tests and in short practice. */
export function readSeen(storage: Storage, userId: string, exam: string): Seen {
  try {
    const seen: unknown = JSON.parse(storage.getItem(seenKey(userId, exam)) ?? "{}");
    return seen && typeof seen === "object" ? (seen as Seen) : {};
  } catch {
    return {};
  }
}

export function markSeen(storage: Storage, userId: string, exam: string, ids: string[]) {
  const seen = { ...readSeen(storage, userId, exam) };
  for (const id of ids) seen[id] = (seen[id] ?? 0) + 1;
  try {
    storage.setItem(seenKey(userId, exam), JSON.stringify(seen));
  } catch {
    // Full or blocked storage: a later test may repeat questions.
  }
}
