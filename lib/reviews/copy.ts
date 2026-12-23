// Words for the lesson and Today. Pure functions.
import type { MistakeKind } from "@/lib/strokes";
import type { LessonPlan } from "./lesson";
import { daysBetween, type Day } from "./schedule";

export const plural = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

const COUNTED = { kana: (n: number) => plural(n, "letter"), word: (n: number) => plural(n, "word"), kanji: (n: number) => `${n} kanji` };
const KINDS = ["kana", "word", "kanji"] as const;

const list = (parts: string[]) => (parts.length > 2 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts.join(" and "));

export function lessonTitle({ reviews, fresh, check }: LessonPlan): string {
  const counts = (items: LessonPlan["fresh"]) =>
    KINDS.map((kind) => ({ kind, n: items.filter((i) => i.kind === kind).length })).filter((c) => c.n > 0);
  const newOnes = counts(fresh);
  const mixed = newOnes.length > 1;
  const noun = newOnes[0]?.kind === "word" ? "word" : newOnes[0]?.kind === "kanji" ? "kanji" : "letter";
  const nouns = noun === "kanji" || fresh.length === 1 ? noun : `${noun}s`;
  const each = list(newOnes.map(({ kind, n }) => (kind === "kanji" ? `${n} new kanji` : COUNTED[kind](n).replace(" ", " new "))));

  if (reviews.length === 0) {
    if (fresh.length === 0) return "Nothing is due";
    if (mixed) return `${each} today`;
    return check ? `${COUNTED[newOnes[0].kind](fresh.length)} to try from memory` : `${fresh.length} new ${nouns} today`;
  }

  const old = counts(reviews);
  const due = `${list(old.map(({ kind, n }) => COUNTED[kind](n)))} ${reviews.length === 1 ? "is" : "are"} due`;
  if (fresh.length === 0) return due;
  if (mixed) return `${due}, then ${each}`;
  if (check) return `${due}, then ${fresh.length} to try`;
  const sameKind = old.length === 1 && old[0].kind === newOnes[0].kind;
  return `${due}, then ${fresh.length} new ${sameKind ? (fresh.length === 1 ? "one" : "ones") : nouns}`;
}

const format = (day: Day, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));

export const weekday = (day: Day, style: "short" | "long" = "long") => format(day, { weekday: style });
export const longDate = (day: Day) => format(day, { weekday: "long", day: "numeric", month: "long" }).replace(",", "");

export function ago(day: Day, today: Day): string {
  const days = daysBetween(day, today);
  if (days <= 0) return "earlier today";
  return days === 1 ? "yesterday" : `${days} days ago`;
}

export function dayPhrase(day: Day, today: Day): string {
  const days = daysBetween(today, day);
  if (days <= 0) return "today";
  if (days === 1) return "tomorrow";
  return days < 7 ? `on ${weekday(day)}` : `on ${format(day, { day: "numeric", month: "long" })}`;
}

/** The latest single day off between two study days. Longer breaks are not remarked on. */
export function restDay(week: { day: Day; studied: boolean }[]): string | null {
  for (let i = week.length - 2; i > 0; i--) {
    if (!week[i].studied && week[i - 1].studied && week[i + 1].studied) return weekday(week[i].day);
  }
  return null;
}

const REASONS: Record<MistakeKind, string> = {
  order: "The strokes came in a different order.",
  direction: "One stroke went in the wrong direction.",
  shape: "One stroke had a different shape.",
};

export function missReason(mistake: string | null | undefined): string {
  return REASONS[mistake as MistakeKind] ?? "";
}
