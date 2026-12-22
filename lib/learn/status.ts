export type LearnStatus = "known" | "learning" | "new";

/** Recalled correctly on this many different days counts as known. */
export const DAYS_TO_KNOW = 3;

export const STATUS_LABEL: Record<LearnStatus, string> = {
  known: "Known",
  learning: "Learning",
  new: "Not started",
};

/** The status a learner picked by hand, as stored in the progress tables. */
export type Marked = "unlearned" | "reviewing" | "mastered";

export function learnStatus({
  daysRecalled = 0,
  inReview = false,
  marked = "unlearned",
}: {
  daysRecalled?: number;
  inReview?: boolean;
  marked?: Marked;
}): LearnStatus {
  if (daysRecalled >= DAYS_TO_KNOW || marked === "mastered") return "known";
  if (daysRecalled > 0 || inReview || marked === "reviewing") return "learning";
  return "new";
}

export type StatusCount = Record<LearnStatus, number>;

export function countStatuses(statuses: LearnStatus[]): StatusCount {
  const count: StatusCount = { known: 0, learning: 0, new: 0 };
  for (const status of statuses) count[status] += 1;
  return count;
}

export const describeCount = ({ known, learning, new: untouched }: StatusCount) =>
  `${known} known, ${learning} learning, ${untouched} to go`;
