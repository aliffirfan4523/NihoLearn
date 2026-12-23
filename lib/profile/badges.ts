/** What badges are earned for. Everything is counted from what is already stored, so nobody starts from nothing. */
export interface Totals {
  hiragana: number;
  katakana: number;
  kanji: number;
  words: number;
  days: number;
  longestRun: number;
  answers: number;
  stages: number;
  shops: number;
  stories: number;
  friends: number;
}

export type BadgeId =
  | "firstLetter" | "firstShop" | "hiragana" | "katakana" | "kanji" | "words"
  | "week" | "month" | "hundredDays" | "run" | "answers" | "stories" | "friends" | "halfway" | "path";

interface Rule {
  id: BadgeId;
  name: string;
  /** What to do for it. */
  how: string;
  counts: keyof Totals;
  goal: number;
}

export const BADGES: Rule[] = [
  { id: "firstLetter", name: "First letter", how: "Write a hiragana from memory", counts: "hiragana", goal: 1 },
  { id: "firstShop", name: "Open for business", how: "Open a shop on your street", counts: "shops", goal: 1 },
  { id: "hiragana", name: "All hiragana", how: "Write all 46 from memory", counts: "hiragana", goal: 46 },
  { id: "katakana", name: "All katakana", how: "Write all 46 from memory", counts: "katakana", goal: 46 },
  { id: "kanji", name: "Kanji writer", how: "Write 10 kanji from memory", counts: "kanji", goal: 10 },
  { id: "words", name: "Word collector", how: "Remember 100 words", counts: "words", goal: 100 },
  { id: "week", name: "Seven days", how: "Study on 7 days, in any order", counts: "days", goal: 7 },
  { id: "month", name: "Thirty days", how: "Study on 30 days, in any order", counts: "days", goal: 30 },
  { id: "hundredDays", name: "Hundred days", how: "Study on 100 days, in any order", counts: "days", goal: 100 },
  { id: "run", name: "Full week", how: "Study 7 days in a row", counts: "longestRun", goal: 7 },
  { id: "answers", name: "Thousand answers", how: "Answer 1000 questions", counts: "answers", goal: 1000 },
  { id: "stories", name: "Bookworm", how: "Finish the quiz of 5 stories", counts: "stories", goal: 5 },
  { id: "friends", name: "Good neighbour", how: "Make 3 friends in the town", counts: "friends", goal: 3 },
  { id: "halfway", name: "Halfway up", how: "Finish 12 stages", counts: "stages", goal: 12 },
  { id: "path", name: "The summit", how: "Finish all 24 stages", counts: "stages", goal: 24 },
];

export interface Badge extends Rule {
  /** Never more than the goal. */
  done: number;
  earned: boolean;
}

const SHOWN = 6;

/** The few to show first: the latest ones earned, then the closest ones still open. The rest follow in their own order. */
export function firstBadges(badges: Badge[]): { first: Badge[]; rest: Badge[] } {
  const earned = badges.filter((b) => b.earned).reverse();
  const open = badges.filter((b) => !b.earned).sort((a, b) => b.done / b.goal - a.done / a.goal);
  const fromEarned = Math.max(SHOWN / 2, SHOWN - open.length);
  const kept = earned.slice(0, fromEarned);
  const first = [...kept, ...open.slice(0, SHOWN - kept.length)];
  return { first, rest: badges.filter((b) => !first.includes(b)) };
}

export const badgesFor = (totals: Totals): Badge[] =>
  BADGES.map((rule) => ({ ...rule, done: Math.min(rule.goal, totals[rule.counts]), earned: totals[rule.counts] >= rule.goal }));
