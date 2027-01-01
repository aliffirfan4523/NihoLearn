// What goes into one day's lesson, and in what order. Pure functions.
import type { Drill } from "@/lib/learn/ways";
import { BASIC_ROWS, DAKUTEN_ROWS } from "@/lib/kana-groups";
import type { Day } from "./schedule";

export const MAX_REVIEWS = 20;
/** New letters or words a day, unless the learner asked for more in Settings. */
export const NEW_LETTERS = 5;
const MOST_NEW = 15;
/** A letter tried before being taught takes about half as long. */
export const CHECK_LETTERS = 10;
const MAX_CHECK_MISSES = 3;

/** New items a day from the learner's goal, within what a day can hold. */
export const newPerDay = (goal: number) => Math.min(MOST_NEW, Math.max(NEW_LETTERS, goal));

/** Missed days in a row that count as a break. */
export const BREAK_DAYS = 3;

/**
 * Reviews in one lesson. More new things a day come back as more reviews, so a bigger goal gets
 * a longer lesson, or a backlog would hold the new ones up most days. The first day back
 * after a break stays short.
 */
export function reviewLimit(perDay: number, afterBreak: boolean): number {
  return afterBreak ? MAX_REVIEWS : Math.max(MAX_REVIEWS, perDay * 4);
}

/** The learner's answer to "What can you read today?" */
export type StartingPoint = "nothing" | "some" | "all";

export interface Letter {
  kind: "kana";
  itemId: string;
  character: string;
  script: "hiragana" | "katakana";
  romaji: string;
  lastDay: Day | null;
  /** Ask from memory before teaching: the learner may already know it. */
  tryFirst?: boolean;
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

export interface KanjiCard {
  kind: "kanji";
  /** The character itself. */
  itemId: string;
  character: string;
  meaning: string;
  reading: string;
  /** KanjiVG paths in writing order. */
  strokes: string[];
  lastDay: Day | null;
}

export type LessonItem = Letter | WordCard | KanjiCard;

export type StepType =
  | "meet" // a new letter with its memory hint, or a new kanji with its meaning
  | "trace" // over the pale guide
  | "write" // from memory
  | "check" // from memory, before being taught
  | "learn" // a new word with its meaning
  | "card" // recall a word, then say whether it was known
  | "drill"; // another way to practise a letter or word; nothing is saved

export interface Step {
  type: StepType;
  item: LessonItem;
  drill?: Drill["step"];
}

export interface PlanInput {
  /** Items due today, in the order they should be asked. */
  due: LessonItem[];
  /** Letters, words and kanji not met yet, in the order they should be taught. */
  next: LessonItem[];
  /** New items already started today. */
  startedToday: number;
  start: StartingPoint;
  /** New items a day. */
  perDay?: number;
  /** The learner asked for another set. */
  more?: boolean;
  /** Nothing has been reviewed for a few days. */
  afterBreak?: boolean;
}

export interface LessonPlan {
  reviews: LessonItem[];
  fresh: LessonItem[];
  /** True when every new letter is tried before it is taught. */
  check: boolean;
  /** Due items left for the next lesson. */
  waiting: number;
  /** The most reviews a lesson holds for this learner today. */
  limit?: number;
  /** Practice between meeting the new letters or words and recalling them. */
  drills?: Drill[];
  /** A few questions after everything else, from what was reviewed. */
  after?: Drill[];
}

export function planLesson(input: PlanInput): LessonPlan {
  const limit = reviewLimit(input.perDay ?? NEW_LETTERS, input.afterBreak ?? false);
  const reviews = input.due.slice(0, limit);
  const waiting = input.due.length - reviews.length;
  const next = input.start === "all" ? input.next.filter((item) => item.kind !== "kana") : input.next;

  let room = waiting > 0 ? 0 : input.more ? NEW_LETTERS : Math.max(0, (input.perDay ?? NEW_LETTERS) - input.startedToday);
  const fresh: LessonItem[] = [];
  for (const item of next) {
    const tryFirst = item.kind === "kana" && (input.start === "some" || item.tryFirst === true);
    // A lesson of letters to try from memory is not mixed with words to be taught.
    if (fresh.length > 0 && triedFirst(fresh[0]) && item.kind === "word") break;
    const cost = tryFirst ? NEW_LETTERS / CHECK_LETTERS : 1;
    if (cost > room) break;
    room -= cost;
    fresh.push(tryFirst ? { ...item, tryFirst } : item);
  }
  return { reviews, fresh, check: fresh.length > 0 && fresh.every(triedFirst), waiting, limit };
}

const triedFirst = (item: LessonItem) => item.kind === "kana" && item.tryFirst === true;

export function startSteps(plan: LessonPlan): Step[] {
  const ask = (item: LessonItem): Step => ({ type: item.kind === "word" ? "card" : "write", item });
  const checks = plan.fresh.filter(triedFirst);
  const taught = plan.fresh.filter((item) => !triedFirst(item));
  const practise = (drills: Drill[] | undefined, items: LessonItem[]) =>
    (drills ?? []).flatMap((drill): Step[] => {
      const item = items.find((t) => t.itemId === drill.itemId);
      return item ? [{ type: "drill", item, drill: drill.step }] : [];
    });
  return [
    ...plan.reviews.map(ask),
    ...checks.map((item): Step => ({ type: "check", item })),
    ...taught.flatMap((item): Step[] =>
      item.kind === "word" ? [{ type: "learn", item }] : [{ type: "meet", item }, { type: "trace", item }]
    ),
    ...practise(plan.drills, taught),
    ...taught.map(ask),
    ...practise(plan.after, [...plan.reviews, ...plan.fresh]),
  ];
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

const REVIEW_SECONDS = 15;
const NEW_SECONDS = 40;

export function estimateMinutes(plan: LessonPlan): number {
  const quick = plan.reviews.length + plan.fresh.filter(triedFirst).length;
  const slow = plan.fresh.length - plan.fresh.filter(triedFirst).length;
  return Math.max(1, Math.round((quick * REVIEW_SECONDS + slow * NEW_SECONDS) / 60));
}

const VOWELS = "aiueo";

const SINGLE_ROWS = [...BASIC_ROWS, ...DAKUTEN_ROWS];

/** Single letters, hiragana first, in chart order (a i u e o, ka ki ku ke ko), marked letters after the basic ones. */
export function letterOrder<T extends { type: string; row: string; romaji: string }>(kana: T[]): T[] {
  const place = (k: T) =>
    (k.type === "hiragana" ? 0 : 1000) +
    SINGLE_ROWS.indexOf(k.row) * 10 +
    // ん has no vowel and closes the last row.
    (k.romaji === "n" ? 9 : VOWELS.indexOf(k.romaji.slice(-1)));
  return kana.filter((k) => SINGLE_ROWS.includes(k.row)).sort((a, b) => place(a) - place(b));
}
