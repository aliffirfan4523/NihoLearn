// When a letter or word comes back. Pure functions, shared by server and client.
//
// Each time an item is remembered on or after its due day, it waits longer.
// A miss brings it back tomorrow and halves its stage. Missing a day never
// costs anything: items stay due, and a long gap survived counts in the
// learner's favour.

/** Days until the next review at each stage. */
export const STAGE_DAYS = [1, 3, 7, 14, 30, 60, 120, 240] as const;

/** From this stage on (a gap of three weeks or more) an item counts as known. */
export const KNOWN_STAGE = 4;

const MAX_STAGE = STAGE_DAYS.length - 1;
const MAX_STEPS_PER_ANSWER = 2;
const DAY_MS = 86_400_000;

/** A calendar day in the learner's own time zone, "2026-12-22". */
export type Day = string;

export interface ReviewState {
  stage: number;
  lastDay: Day;
  dueDay: Day;
  /** Remembered at least once. Never goes back to false. */
  learned: boolean;
}

export interface AnswerInput {
  correct: boolean;
  day: Day;
  /** First answer to an item the learner said they already knew. */
  alreadyKnew?: boolean;
}

export function addDays(day: Day, days: number): Day {
  return new Date(Date.parse(day) + days * DAY_MS).toISOString().slice(0, 10);
}

export function daysBetween(from: Day, to: Day): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
}

/** The learner's calendar day. `offset` is Date.getTimezoneOffset(): -480 for UTC+8. */
export function localDay(at: Date, offset: number): Day {
  return new Date(at.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

/** The instant the learner's day begins. */
export function dayStart(day: Day, offset: number): Date {
  return new Date(Date.parse(day) + offset * 60_000);
}

export function isDue(dueDay: Day, today: Day): boolean {
  return dueDay <= today;
}

export function applyAnswer(state: ReviewState | null, answer: AnswerInput): ReviewState {
  const { correct, day } = answer;

  if (!state) {
    const stage = correct && answer.alreadyKnew ? 1 : 0;
    return { stage, lastDay: day, dueDay: addDays(day, STAGE_DAYS[stage]), learned: correct };
  }

  if (!correct) {
    return { ...state, stage: Math.floor(state.stage / 2), lastDay: day, dueDay: addDays(day, 1) };
  }

  // Extra practice proves little, so it does not push the next review back.
  if (!isDue(state.dueDay, day)) return { ...state, learned: true };

  const survived = daysBetween(state.lastDay, day);
  let stage = Math.min(state.stage + 1, MAX_STAGE);
  for (let step = 1; step < MAX_STEPS_PER_ANSWER && stage < MAX_STAGE && STAGE_DAYS[stage] <= survived; step++) stage++;
  return { stage, lastDay: day, dueDay: addDays(day, STAGE_DAYS[stage]), learned: true };
}
