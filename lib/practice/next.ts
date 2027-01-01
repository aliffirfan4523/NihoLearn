// What Today offers to practise once the lesson is done.
import { daysBetween, type Day } from "@/lib/reviews/schedule";

export interface Suggestion {
  title: string;
  text: string;
  href: string;
  action: string;
}

/** The basic hiragana. With them all written, whole sentences can be read. */
const HIRAGANA = 46;

/** One a day, in turn, so that each is met within a week. The grammar quiz is N5 only. */
const drills = (level: string): Suggestion[] => [
  { title: "Hear a whole sentence", text: "Listen to a line from the stories and pick what it meant.", href: `/practice/listening?hear=${level}`, action: "Listening quiz" },
  ...(level === "N5" ? [{ title: "Fill the gap", text: "Ten sentences, each missing a bit of N5 grammar.", href: "/practice/grammar", action: "Grammar quiz" }] : []),
  { title: "Numbers and prices", text: "Ten prices, clocks and dates to read.", href: "/practice/numbers", action: "Practise numbers" },
  { title: "Write what you hear", text: "Ten sentences, in kana or in English letters.", href: "/practice/dictation", action: "Dictation" },
];

/** One thing to do next: mistakes first, then whatever suits the letters written so far. */
export function nextPractice({ mistakes, written, today, level = "N5" }: { mistakes: number; written: number; today: Day; level?: string }): Suggestion | null {
  if (mistakes > 0) {
    return {
      title: "Put right what you missed",
      text: `${mistakes} ${mistakes === 1 ? "thing" : "things"} to try again.`,
      href: "/practice/mistakes",
      action: "My mistakes",
    };
  }
  if (written >= HIRAGANA) {
    const all = drills(level);
    return all[daysBetween("2026-01-01", today) % all.length];
  }
  if (written > 0) {
    return { title: "Use what you know", text: "Ten mixed questions on the letters and words you have started.", href: "/practice/mixed", action: "Mixed practice" };
  }
  return null;
}
