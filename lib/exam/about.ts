// What pages in the browser need to know about an exam, without loading every question.
import type { Exam, QuestionType } from "@/lib/exam/types";

export const TYPE_NAMES: Record<QuestionType, string> = {
  "reading-word": "Reading words", writing: "Writing words", formation: "Building words", context: "Words in a sentence", same: "Same meaning", usage: "Using a word",
  form: "Grammar in a sentence", order: "Sentence order", cloze: "Grammar in a text", talk: "What to say",
  passage: "Reading a text", notice: "Reading a notice",
  task: "What to do next", point: "Finding the point", gist: "The main idea", say: "What to say, by ear", reply: "Quick replies",
};

/** The fluent speaker who checked the questions and lessons. Null shows learners a note. */
export const EXAM_CHECKED_BY: string | null = null;

export const minutesOf = (exam: Exam) => exam.totalMinutes ?? exam.sections.reduce((sum, s) => sum + (s.minutes ?? 0), 0);
export const countOf = (exam: Exam) => exam.sections.reduce((sum, s) => sum + Object.values(s.counts).reduce((a, b) => a + b, 0), 0);
