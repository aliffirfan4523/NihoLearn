// Words for the lesson and Today. Pure functions.
import type { MistakeKind } from "@/lib/strokes";
import type { LessonPlan } from "./lesson";
import { daysBetween, type Day } from "./schedule";

export const plural = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

export function lessonTitle({ reviews, fresh, check }: LessonPlan): string {
  const letters = reviews.filter((r) => r.kind === "kana").length;
  const words = reviews.length - letters;
  const noun = fresh[0]?.kind === "word" ? "word" : "letter";
  const newLetters = fresh.filter((f) => f.kind === "kana").length;
  const mixed = newLetters > 0 && newLetters < fresh.length;
  const both = `${plural(newLetters, "new letter")} and ${plural(fresh.length - newLetters, "new word")}`;

  if (reviews.length === 0) {
    if (fresh.length === 0) return "Nothing is due";
    if (mixed) return `${both} today`;
    return check ? `${plural(fresh.length, noun)} to try from memory` : `${fresh.length} new ${fresh.length === 1 ? noun : `${noun}s`} today`;
  }

  const parts = [letters && plural(letters, "letter"), words && plural(words, "word")].filter(Boolean);
  const due = `${parts.join(" and ")} ${reviews.length === 1 ? "is" : "are"} due`;
  if (fresh.length === 0) return due;
  if (mixed) return `${due}, then ${both}`;
  if (check) return `${due}, then ${fresh.length} to try`;
  const sameKind = parts.length === 1 && (letters > 0) === (noun === "letter");
  const ones = fresh.length === 1 ? "one" : "ones";
  return `${due}, then ${fresh.length} new ${sameKind ? ones : fresh.length === 1 ? noun : `${noun}s`}`;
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
