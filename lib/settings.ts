/** New letters or words a day that a learner can pick. */
export const DAILY_AMOUNTS = [5, 10, 15] as const;
export type DailyAmount = (typeof DAILY_AMOUNTS)[number];

/** Typed by the learner before their data is deleted. */
export const DELETE_WORD = "delete";

/** For new passwords. Older, shorter ones still work for logging in. */
export const SHORTEST_PASSWORD = 8;
