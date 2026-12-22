// One shape for textbook, beginner and everyday grammar, each with questions.
import { n5Grammar } from "@/lib/data/n5-grammar";
import { everydayParticles } from "@/lib/everyday/particles";
import { everydayPoints } from "@/lib/everyday/points";
import { beginnerPoints } from "./beginner";
import type { GapQuestion } from "@/lib/practice/grammar";

export interface PathPoint {
  id: string;
  /** The level its progress is saved under. */
  level: "N5" | "Everyday" | "Path";
  title: string;
  meaning: string;
  /** How to build it, or when to say it. */
  use: string;
  /** What a textbook teaches for the same thing. */
  instead?: string;
  examples: { japanese: string; reading: string; english: string }[];
  questions: GapQuestion[];
}

/** Points about one particle borrow their questions from the particle set. */
const PARTICLE_OF: Record<string, string> = { n5_g003: "が", n5_g004: "を", n5_g005: "に", n5_g006: "で", n5_g007: "と", n5_g008: "も" };

const gap = (text: string, reading: string, clue: string, answer: string, wrong: string[], why: string): GapQuestion => ({ text, reading, clue, answer, wrong, why });

/** Written for the path. They need a fluent speaker's check, like the everyday sentences. */
const WRITTEN: Record<string, GapQuestion[]> = {
  n5_g001: [
    gap("私＿学生です。", "わたし＿ がくせいです。", "I am a student.", "は", ["を", "に", "で"], "は marks what you are talking about. As a particle it is said “wa”."),
    gap("これ＿本です。", "これ＿ ほんです。", "This is a book.", "は", ["を", "へ", "と"], "は marks what you are talking about."),
  ],
  n5_g002: [
    gap("私は先生＿。", "わたしは せんせい＿。", "I am not a teacher.", "じゃないです", ["です", "でした", "ですか"], "じゃないです turns “is” into “is not”."),
    gap("今日は月曜日＿。", "きょうは げつようび＿。", "Today is not Monday.", "じゃないです", ["です", "でした", "ですね"], "じゃないです turns “is” into “is not”."),
  ],
  n5_g007: [gap("友だち＿映画を見ました。", "ともだち＿ えいがを みました。", "I watched a film with a friend.", "と", ["を", "へ", "が"], "と also marks who you do something with.")],
  n5_g008: [gap("これ＿ください。", "これ＿ ください。", "This one too, please.", "も", ["に", "で", "へ"], "も means “too”.")],
  n5_g009: [
    gap("これは私＿かばんです。", "これは わたし＿ かばんです。", "This is my bag.", "の", ["を", "に", "へ"], "の joins two nouns: 私のかばん is my bag."),
    gap("田中さんは日本語＿先生です。", "たなかさんは にほんご＿ せんせいです。", "Tanaka is a teacher of Japanese.", "の", ["を", "へ", "で"], "の joins two nouns, with the main one last."),
  ],
  n5_g010: [
    gap("今、本を＿。", "いま、ほんを ＿。", "I am reading a book now.", "読んでいます", ["読みました", "読みません", "読みたいです"], "〜ています is for something going on now."),
    gap("兄は東京に＿。", "あには とうきょうに ＿。", "My older brother lives in Tokyo.", "住んでいます", ["住みました", "住みません", "住みたいです"], "〜ています is also for a state that goes on, such as living somewhere."),
  ],
  n5_g011: [
    gap("水が＿。", "みずが ＿。", "I want to drink water.", "飲みたいです", ["飲みました", "飲みます", "飲みません"], "〜たい says what you want to do."),
    gap("日本へ＿。", "にほんへ ＿。", "I want to go to Japan.", "行きたいです", ["行きました", "行きます", "行きません"], "〜たい says what you want to do."),
  ],
  n5_g012: [
    gap("お酒は＿。", "おさけは ＿。", "I don't drink alcohol.", "飲みません", ["飲みます", "飲みました", "飲みたいです"], "〜ません says you don't, or won't."),
    gap("明日は学校へ＿。", "あしたは がっこうへ ＿。", "I am not going to school tomorrow.", "行きません", ["行きます", "行きました", "行きたいです"], "〜ません says you don't, or won't."),
  ],
  n5_g013: [
    gap("一緒に＿。", "いっしょに ＿。", "Let's eat together.", "食べましょう", ["食べました", "食べます", "食べません"], "〜ましょう means “let's”."),
    gap("少し＿。", "すこし ＿。", "Let's rest a little.", "休みましょう", ["休みました", "休みます", "休みません"], "〜ましょう means “let's”."),
  ],
  n5_g014: [
    gap("雨です＿、タクシーで行きます。", "あめです＿、たくしーで いきます。", "It is raining, so I'll go by taxi.", "から", ["が", "まで", "より"], "から comes after the reason."),
    gap("忙しいです＿、行きません。", "いそがしいです＿、いきません。", "I'm busy, so I won't go.", "から", ["が", "まで", "より"], "から comes after the reason."),
  ],
  n5_g015: [
    gap("電車はバス＿速いです。", "でんしゃは ばす＿ はやいです。", "Trains are faster than buses.", "より", ["まで", "から", "だけ"], "より comes after the thing you compare with."),
    gap("今日は昨日＿寒いです。", "きょうは きのう＿ さむいです。", "Today is colder than yesterday.", "より", ["まで", "から", "だけ"], "より comes after the thing you compare with."),
  ],
};

const points: PathPoint[] = [
  ...n5Grammar.map((point): PathPoint => ({
    id: point.id,
    level: "N5",
    title: point.title,
    meaning: point.meaning,
    use: point.structure,
    examples: point.examples,
    questions: [...(WRITTEN[point.id] ?? []), ...everydayParticles.filter((q) => q.answer === PARTICLE_OF[point.id])],
  })),
  ...beginnerPoints.map((point): PathPoint => ({ ...point, level: "Path" })),
  ...everydayPoints.map((point): PathPoint => ({
    id: point.id,
    level: "Everyday",
    title: point.title,
    meaning: point.meaning,
    use: point.use,
    instead: point.instead,
    examples: point.examples,
    questions: point.questions.map((q) => ({ ...q, why: `${point.title}: ${point.meaning}.` })),
  })),
];

const byId = new Map(points.map((point) => [point.id, point]));

export const getPoint = (id: string): PathPoint | undefined => byId.get(id);
