import type { Exam, ExamSlug } from "@/lib/exam/types";
import { arrange } from "@/lib/exam/content/build";
import { jft } from "@/lib/exam/content/jft";
import { n1 } from "@/lib/exam/content/n1";
import { n2 } from "@/lib/exam/content/n2";
import { n3 } from "@/lib/exam/content/n3";
import { n4 } from "@/lib/exam/content/n4";
import { n5 } from "@/lib/exam/content/n5";

const JLPT_PARTS: Exam["parts"] = [
  { part: "vocab", name: "Vocabulary" },
  { part: "grammar", name: "Grammar" },
  { part: "reading", name: "Reading" },
  { part: "listening", name: "Listening" },
];

// Half the minutes of the real sections, and about half the questions NAT-TEST publishes for the same level.
const three = (vocab: [number, number], reading: [number, number, number], listening: [number, number]): Exam["sections"] => [
  { name: "Vocabulary", parts: ["vocab"], minutes: vocab[0], counts: { vocab: vocab[1] } },
  { name: "Grammar and reading", parts: ["grammar", "reading"], minutes: reading[0], counts: { grammar: reading[1], reading: reading[2] } },
  { name: "Listening", parts: ["listening"], minutes: listening[0], counts: { listening: listening[1] } },
];
const two = (knowledge: [number, number, number, number], listening: [number, number]): Exam["sections"] => [
  { name: "Vocabulary, grammar and reading", parts: ["vocab", "grammar", "reading"], minutes: knowledge[0], counts: { vocab: knowledge[1], grammar: knowledge[2], reading: knowledge[3] } },
  { name: "Listening", parts: ["listening"], minutes: listening[0], counts: { listening: listening[1] } },
];

const jlpt = (slug: ExamSlug, sections: Exam["sections"], questions: Parameters<typeof arrange>[1]): Exam => ({
  slug, name: `JLPT ${slug.toUpperCase()}`, parts: JLPT_PARTS, sections, plays: 1, questions: arrange(slug, questions),
});

export const EXAMS: Record<ExamSlug, Exam> = {
  n5: jlpt("n5", three([10, 11], [20, 7, 5], [15, 12]), n5),
  n4: jlpt("n4", three([13, 14], [28, 10, 5], [18, 14]), n4),
  n3: jlpt("n3", three([15, 18], [35, 13, 6], [20, 14]), n3),
  n2: jlpt("n2", two([53, 18, 12, 7], [25, 16]), n2),
  n1: jlpt("n1", two([55, 18, 12, 7], [28, 16]), n1),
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
      { name: "Script and vocabulary", parts: ["vocab"], counts: { vocab: 12 } },
      { name: "Conversation", parts: ["grammar"], counts: { grammar: 12 } },
      { name: "Listening", parts: ["listening"], counts: { listening: 12 } },
      { name: "Reading", parts: ["reading"], counts: { reading: 12 } },
    ],
    plays: 2,
    questions: arrange("jft", jft),
  },
};

export const EXAM_SLUGS = Object.keys(EXAMS) as ExamSlug[];

export const getExam = (slug: string): Exam | undefined => (Object.hasOwn(EXAMS, slug) ? EXAMS[slug as ExamSlug] : undefined);
