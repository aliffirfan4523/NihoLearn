// Numbers, clock times, dates and counting: how each is said, and a round of questions.
import { pickOptions, shuffle, type ChoiceStep } from "./steps";

const DIGITS = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"];
const HUNDREDS: Record<number, string> = { 1: "ひゃく", 3: "さんびゃく", 6: "ろっぴゃく", 8: "はっぴゃく" };
const THOUSANDS: Record<number, string> = { 1: "せん", 3: "さんぜん", 8: "はっせん" };

/** A whole number from 1 to 99,999. */
export function sayNumber(n: number): string {
  const digit = (place: number) => Math.floor(n / place) % 10;
  const [man, sen, hyaku, ju, one] = [digit(10_000), digit(1_000), digit(100), digit(10), digit(1)];
  return [
    man && `${DIGITS[man]}まん`,
    sen && (THOUSANDS[sen] ?? `${DIGITS[sen]}せん`),
    hyaku && (HUNDREDS[hyaku] ?? `${DIGITS[hyaku]}ひゃく`),
    ju && `${ju === 1 ? "" : DIGITS[ju]}じゅう`,
    DIGITS[one],
  ].filter(Boolean).join("");
}

const HOURS = ["", "いちじ", "にじ", "さんじ", "よじ", "ごじ", "ろくじ", "しちじ", "はちじ", "くじ", "じゅうじ", "じゅういちじ", "じゅうにじ"];
const MINUTES = ["", "いっぷん", "にふん", "さんぷん", "よんぷん", "ごふん", "ろっぷん", "ななふん", "はっぷん", "きゅうふん"];

export function sayTime(hour: number, minute: number): string {
  const tens = Math.floor(minute / 10);
  const lead = tens > 1 ? DIGITS[tens] : "";
  const rest = minute % 10 ? `${tens ? `${lead}じゅう` : ""}${MINUTES[minute % 10]}` : tens ? `${lead}じゅっぷん` : "";
  return HOURS[hour] + rest;
}

const MONTHS = ["", "いちがつ", "にがつ", "さんがつ", "しがつ", "ごがつ", "ろくがつ", "しちがつ", "はちがつ", "くがつ", "じゅうがつ", "じゅういちがつ", "じゅうにがつ"];
const DAYS: Record<number, string> = {
  1: "ついたち", 2: "ふつか", 3: "みっか", 4: "よっか", 5: "いつか", 6: "むいか", 7: "なのか", 8: "ようか", 9: "ここのか", 10: "とおか",
  14: "じゅうよっか", 17: "じゅうしちにち", 19: "じゅうくにち", 20: "はつか", 24: "にじゅうよっか", 27: "にじゅうしちにち", 29: "にじゅうくにち",
};

export const sayDate = (month: number, day: number) => MONTHS[month] + (DAYS[day] ?? `${sayNumber(day)}にち`);

export type Counter = "つ" | "人" | "本" | "枚" | "匹" | "個" | "杯" | "冊" | "歳" | "回";
const COUNTERS: Record<Counter, { things: string; said: string[] }> = {
  つ: { things: "things in general", said: ["ひとつ", "ふたつ", "みっつ", "よっつ", "いつつ", "むっつ", "ななつ", "やっつ", "ここのつ", "とお"] },
  人: { things: "people", said: ["ひとり", "ふたり", "さんにん", "よにん", "ごにん", "ろくにん", "ななにん", "はちにん", "きゅうにん", "じゅうにん"] },
  本: { things: "long things, such as pens and bottles", said: ["いっぽん", "にほん", "さんぼん", "よんほん", "ごほん", "ろっぽん", "ななほん", "はっぽん", "きゅうほん", "じゅっぽん"] },
  枚: { things: "flat things, such as paper and shirts", said: ["いちまい", "にまい", "さんまい", "よんまい", "ごまい", "ろくまい", "ななまい", "はちまい", "きゅうまい", "じゅうまい"] },
  匹: { things: "small animals, such as cats and fish", said: ["いっぴき", "にひき", "さんびき", "よんひき", "ごひき", "ろっぴき", "ななひき", "はっぴき", "きゅうひき", "じゅっぴき"] },
  個: { things: "small things, such as eggs and apples", said: ["いっこ", "にこ", "さんこ", "よんこ", "ごこ", "ろっこ", "ななこ", "はっこ", "きゅうこ", "じゅっこ"] },
  杯: { things: "cups, glasses and bowls of something", said: ["いっぱい", "にはい", "さんばい", "よんはい", "ごはい", "ろっぱい", "ななはい", "はっぱい", "きゅうはい", "じゅっぱい"] },
  冊: { things: "books and magazines", said: ["いっさつ", "にさつ", "さんさつ", "よんさつ", "ごさつ", "ろくさつ", "ななさつ", "はっさつ", "きゅうさつ", "じゅっさつ"] },
  歳: { things: "years of age", said: ["いっさい", "にさい", "さんさい", "よんさい", "ごさい", "ろくさい", "ななさい", "はっさい", "きゅうさい", "じゅっさい"] },
  回: { things: "how many times something happens", said: ["いっかい", "にかい", "さんかい", "よんかい", "ごかい", "ろっかい", "ななかい", "はっかい", "きゅうかい", "じゅっかい"] },
};

/** One to ten of something. */
export const sayCount = (counter: Counter, n: number) => COUNTERS[counter].said[n - 1];

export type Kind = "numbers" | "time" | "dates" | "counting";
export type Way = "listen" | "read";
export const KINDS: { value: Kind; label: string }[] = [
  { value: "numbers", label: "Numbers" },
  { value: "time", label: "Time" },
  { value: "dates", label: "Dates" },
  { value: "counting", label: "Counting" },
];
export const WAYS: { value: Way; label: string }[] = [
  { value: "listen", label: "Hear it" },
  { value: "read", label: "Say it" },
];

interface Item {
  shown: string;
  said: string;
  /** Said after the answer, such as what a counter counts. */
  note?: string;
}

export interface Table {
  title: string;
  rows: { shown: string; said: string }[];
}

/** How the things of one kind are said, to look over before being asked. */
export function tables(kind: Kind): Table[] {
  const table = (title: string, items: Item[]): Table => ({ title, rows: items.map(({ shown, said }) => ({ shown, said })) });
  const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
  if (kind === "numbers")
    return [
      table("1 to 10", upTo(10).map(number)),
      table("Tens", [20, 30, 40, 70, 90].map(number)),
      table("Hundreds", upTo(9).map((n) => number(n * 100))),
      table("Thousands and more", [...upTo(9).map((n) => number(n * 1000)), number(10_000)]),
    ];
  if (kind === "time")
    return [
      table("Hours", upTo(12).map((hour) => time(hour, 0))),
      // The minutes on their own, without the hour in front of them.
      table("Minutes", [...upTo(10), 15, 30, 45].map((minute) => ({ shown: `${minute}分`, said: sayTime(1, minute).slice(HOURS[1].length) }))),
    ];
  if (kind === "dates")
    return [
      table("Months", upTo(12).map((month) => ({ shown: `${month}月`, said: MONTHS[month] }))),
      table("Days of the month", [...upTo(10), 14, 17, 19, 20, 24, 27, 29].map((day) => ({ shown: `${day}日`, said: DAYS[day] }))),
    ];
  return (Object.keys(COUNTERS) as Counter[]).map((counter) => table(`${counter}: ${COUNTERS[counter].things}`, upTo(10).map((n) => count(counter, n))));
}

type Random = () => number;
const from = (low: number, high: number, random: Random) => low + Math.floor(random() * (high - low + 1));
const one = <T>(list: readonly T[], random: Random) => list[Math.floor(random() * list.length)];

const number = (n: number): Item => ({ shown: n.toLocaleString("en-US"), said: sayNumber(n) });
const time = (hour: number, minute: number): Item => ({ shown: `${hour}:${String(minute).padStart(2, "0")}`, said: sayTime(hour, minute) });
const date = (month: number, day: number): Item => ({ shown: `${month}月${day}日`, said: sayDate(month, day) });
const count = (counter: Counter, n: number): Item => ({ shown: `${n}${counter}`, said: sayCount(counter, n), note: `${counter} counts ${COUNTERS[counter].things}.` });

/** One thing to ask, and others that are easy to take for it. */
function draw(kind: Kind, random: Random): { item: Item; near: Item[] } {
  if (kind === "numbers") {
    const size = one([1, 10, 100, 1000], random);
    const n = from(11, 99, random) * size;
    const swapped = Number(String(n).replace(/^(\d)(\d)/, "$2$1"));
    const near = [n + size, n - size, n * 10, Math.floor(n / 10), swapped, n + size * 10, n - size * 10].filter((m) => m > 0 && m < 100_000 && m !== n);
    return { item: number(n), near: near.map(number) };
  }
  if (kind === "time") {
    const [hour, minute] = [from(1, 12, random), random() < 0.7 ? from(0, 11, random) * 5 : from(1, 59, random)];
    const next = (hour % 12) + 1;
    const before = ((hour + 10) % 12) + 1;
    return { item: time(hour, minute), near: [time(next, minute), time(before, minute), time(hour, (minute + 5) % 60), time(hour, (minute + 30) % 60)] };
  }
  if (kind === "dates") {
    // The days that are said their own way come up more often.
    const [month, day] = [from(1, 12, random), random() < 0.6 ? one([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 14, 20, 24], random) : from(11, 28, random)];
    const others = [day - 1, day + 1, day + 10, day - 10, day === 4 ? 8 : 4].filter((d) => d >= 1 && d <= 28 && d !== day);
    return { item: date(month, day), near: [...others.map((d) => date(month, d)), date((month % 12) + 1, day)] };
  }
  const counter = one(Object.keys(COUNTERS) as Counter[], random);
  const n = from(1, 10, random);
  return { item: count(counter, n), near: [1, 2, 3, 4, 6, 8, 10].filter((m) => m !== n).map((m) => count(counter, m)) };
}

export function countRound(kind: Kind, way: Way, length = 10, random: Random = Math.random): ChoiceStep[] {
  const asked = new Map<string, { item: Item; near: Item[] }>();
  while (asked.size < length) {
    const drawn = draw(kind, random);
    asked.set(drawn.item.shown, drawn);
  }
  return shuffle([...asked.values()], random).map(({ item, near }): ChoiceStep => {
    const reveal = `${item.shown} is ${item.said}.${item.note ? ` ${item.note}` : ""}`;
    return way === "listen"
      ? { type: "choice", question: "Which one did you hear?", sound: item.said, options: pickOptions(item.shown, near.map((n) => n.shown), random), answer: item.shown, reveal }
      : { type: "choice", question: "How do you say it?", text: item.shown, options: pickOptions(item.said, near.map((n) => n.said), random), optionsAreJapanese: true, answer: item.said, reveal };
  });
}
