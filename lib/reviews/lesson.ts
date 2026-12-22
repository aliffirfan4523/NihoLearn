// What goes into one day's lesson, and in what order. Pure functions.
import { BASIC_ROWS } from "@/lib/kana-groups";
import type { Day } from "./schedule";

export const MAX_REVIEWS = 20;
export const NEW_LETTERS = 5;
export const CHECK_LETTERS = 10;
const MAX_CHECK_MISSES = 3;

/** The learner's answer to "What can you read today?" */
export type StartingPoint = "nothing" | "some" | "all";

export interface Letter {
  kind: "kana";
  itemId: string;
  character: string;
  romaji: string;
  lastDay: Day | null;
  hint?: string;
  example?: { word: string; romaji: string; meaning: string };
}

export interface WordCard {
  kind: "word";
  itemId: string;
  text: string;
  reading: string;
  meaning: string;
  lastDay: Day | null;
  hint?: string;
}

export type LessonItem = Letter | WordCard;

export type StepType =
  | "meet" // a new letter with its memory hint
  | "trace" // over the pale guide
  | "write" // from memory
  | "check" // from memory, before being taught
  | "learn" // a new word with its meaning
  | "card"; // recall a word, then say whether it was known

export interface Step {
  type: StepType;
  item: LessonItem;
}

export interface PlanInput {
  /** Items due today, in the order they should be asked. */
  due: LessonItem[];
  newLetters: Letter[];
  newWords: WordCard[];
  /** New items already started today. */
  startedToday: number;
  start: StartingPoint;
  /** The learner asked for another set. */
  more?: boolean;
}

export interface LessonPlan {
  reviews: LessonItem[];
  fresh: LessonItem[];
  /** True when the new letters are checked before they are taught. */
  check: boolean;
  /** Due items left for the next lesson. */
  waiting: number;
}

export function planLesson(input: PlanInput): LessonPlan {
  const reviews = input.due.slice(0, MAX_REVIEWS);
  const waiting = input.due.length - reviews.length;
  const letters = input.start === "all" ? [] : input.newLetters;
  const check = input.start === "some" && letters.length > 0;
  const size = check ? CHECK_LETTERS : NEW_LETTERS;
  const room = waiting > 0 ? 0 : input.more ? size : Math.max(0, size - input.startedToday);
  const pool: LessonItem[] = letters.length > 0 ? letters : input.newWords;
  return { reviews, fresh: pool.slice(0, room), check, waiting };
}

export function startSteps(plan: LessonPlan): Step[] {
  const ask = (item: LessonItem): Step => ({ type: item.kind === "kana" ? "write" : "card", item });
  const reviews = plan.reviews.map(ask);
  if (plan.check) return [...reviews, ...plan.fresh.map((item): Step => ({ type: "check", item }))];
  const teach = plan.fresh.flatMap((item): Step[] =>
    item.kind === "kana" ? [{ type: "meet", item }, { type: "trace", item }] : [{ type: "learn", item }]
  );
  return [...reviews, ...teach, ...plan.fresh.map(ask)];
}

/** The steps that remain once the step at `index` has been answered. */
export function afterStep(steps: Step[], index: number, correct: boolean, missesBefore = 0): Step[] {
  const { type, item } = steps[index];
  if (correct || (type !== "write" && type !== "check")) return steps;

  const done = steps.slice(0, index + 1);
  const rest = steps.slice(index + 1);
  if (type === "write") return [...done, { type: "trace", item }, ...rest];

  const enough = missesBefore + 1 >= MAX_CHECK_MISSES;
  return [
    ...done,
    { type: "meet", item },
    { type: "trace", item },
    ...rest.filter((s) => !(enough && s.type === "check")),
    { type: "write", item },
  ];
}

const SECONDS = { review: 15, new: 40, check: 15 };

export function estimateMinutes(plan: LessonPlan): number {
  const each = plan.check ? SECONDS.check : SECONDS.new;
  return Math.max(1, Math.round((plan.reviews.length * SECONDS.review + plan.fresh.length * each) / 60));
}

const VOWELS = "aiueo";

/** The 92 basic kana, hiragana first, in chart order (a i u e o, ka ki ku ke ko). */
export function letterOrder<T extends { type: string; row: string; romaji: string }>(kana: T[]): T[] {
  const place = (k: T) =>
    (k.type === "hiragana" ? 0 : 1000) +
    BASIC_ROWS.indexOf(k.row) * 10 +
    // ん has no vowel and closes the last row.
    (k.romaji === "n" ? 9 : VOWELS.indexOf(k.romaji.slice(-1)));
  return kana.filter((k) => BASIC_ROWS.includes(k.row)).sort((a, b) => place(a) - place(b));
}
