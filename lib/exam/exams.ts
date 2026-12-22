import type { Exam, ExamSlug } from "@/lib/exam/types";
import { arrange, type Draft } from "@/lib/exam/content/build";
import { jft } from "@/lib/exam/content/jft";
import { n1 } from "@/lib/exam/content/n1";
import { n1Test } from "@/lib/exam/content/n1-test";
import { n2 } from "@/lib/exam/content/n2";
import { n2Test } from "@/lib/exam/content/n2-test";
import { n3 } from "@/lib/exam/content/n3";
import { n3Test } from "@/lib/exam/content/n3-test";
import { n4 } from "@/lib/exam/content/n4";
import { n4Test } from "@/lib/exam/content/n4-test";
import { n5 } from "@/lib/exam/content/n5";
import { n5Test } from "@/lib/exam/content/n5-test";

const JLPT_PARTS: Exam["parts"] = [
  { part: "vocab", name: "Vocabulary" },
  { part: "grammar", name: "Grammar" },
  { part: "reading", name: "Reading" },
  { part: "listening", name: "Listening" },
];

// The minutes and the number of questions per section are those NAT-TEST publishes for the same level
// (nat-test.jp/en/level.html, read 2026-12-22). How a section divides over the kinds of question is our choice.
const VOCAB = "Vocabulary", TEXT = "Grammar and reading", ALL = "Vocabulary, grammar and reading", LISTEN = "Listening";

const jlpt = (slug: ExamSlug, sections: Exam["sections"], practice: Draft[], testOnly: Draft[]): Exam => ({
  slug, name: `JLPT ${slug.toUpperCase()}`, parts: JLPT_PARTS, sections, plays: 1, questions: arrange(slug, practice, testOnly),
});

export const EXAMS: Record<ExamSlug, Exam> = {
  n5: jlpt("n5", [
    { name: VOCAB, minutes: 20, counts: { "reading-word": 7, writing: 5, context: 6, same: 3 } },
    { name: TEXT, minutes: 40, counts: { form: 9, order: 4, cloze: 4, passage: 3, notice: 2 } },
    { name: LISTEN, minutes: 30, counts: { task: 7, point: 6, say: 5, reply: 6 } },
  ], n5, n5Test),
  n4: jlpt("n4", [
    { name: VOCAB, minutes: 25, counts: { "reading-word": 7, writing: 5, context: 8, same: 4, usage: 4 } },
    { name: TEXT, minutes: 55, counts: { form: 13, order: 4, cloze: 4, passage: 6, notice: 2 } },
    { name: LISTEN, minutes: 35, counts: { task: 8, point: 7, say: 5, reply: 8 } },
  ], n4, n4Test),
  n3: jlpt("n3", [
    { name: VOCAB, minutes: 30, counts: { "reading-word": 8, writing: 6, context: 11, same: 5, usage: 5 } },
    { name: TEXT, minutes: 70, counts: { form: 13, order: 5, cloze: 5, passage: 14, notice: 2 } },
    { name: LISTEN, minutes: 40, counts: { task: 6, point: 6, gist: 3, say: 4, reply: 9 } },
  ], n3, n3Test),
  n2: jlpt("n2", [
    { name: ALL, minutes: 105, counts: { "reading-word": 5, writing: 5, formation: 3, context: 7, same: 5, usage: 5, form: 12, order: 5, cloze: 4, passage: 22, notice: 2 } },
    { name: LISTEN, minutes: 50, counts: { task: 5, point: 8, gist: 6, reply: 13 } },
  ], n2, n2Test),
  n1: jlpt("n1", [
    { name: ALL, minutes: 110, counts: { "reading-word": 6, context: 7, same: 6, usage: 6, form: 10, order: 5, cloze: 4, passage: 25, notice: 2 } },
    { name: LISTEN, minutes: 55, counts: { task: 5, point: 7, gist: 6, reply: 13 } },
  ], n1, n1Test),
  jft: {
    slug: "jft",
    name: "JFT-Basic",
    parts: [
      { part: "vocab", name: "Script and vocabulary" },
      { part: "grammar", name: "Conversation" },
      { part: "listening", name: "Listening" },
      { part: "reading", name: "Reading" },
    ],
    totalMinutes: 60,
    sections: [
      { name: "Script and vocabulary", counts: { "reading-word": 2, writing: 2, context: 8 } },
      { name: "Conversation", counts: { talk: 12 } },
      { name: "Listening", counts: { task: 5, point: 4, reply: 3 } },
      { name: "Reading", counts: { notice: 8, passage: 4 } },
    ],
    plays: 2,
    questions: arrange("jft", jft),
  },
};

export const EXAM_SLUGS = Object.keys(EXAMS) as ExamSlug[];

export const getExam = (slug: string): Exam | undefined => (Object.hasOwn(EXAMS, slug) ? EXAMS[slug as ExamSlug] : undefined);
