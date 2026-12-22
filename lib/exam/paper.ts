import type { Exam, ExamQuestion, QuestionType } from "@/lib/exam/types";
import { shuffle } from "@/lib/practice/steps";

/** The question ids of one test, by section. */
export type Paper = string[][];
export type Answers = Record<string, number>;

/** Picks the questions of a test. They stay in the order they were written, so a text keeps its questions together. */
export function drawTest(exam: Exam, random = Math.random): Paper {
  return exam.sections.map((section) =>
    section.parts.flatMap((part) => {
      const all = exam.questions.filter((q) => q.part === part);
      const picked = new Set(shuffle(all, random).slice(0, section.counts[part]));
      return all.filter((q) => picked.has(q)).map((q) => q.id);
    }),
  );
}

/** The questions of one section. Ids that no longer exist are left out. */
export function sectionQuestions(exam: Exam, paper: Paper, section: number): ExamQuestion[] {
  const byId = new Map(exam.questions.map((q) => [q.id, q]));
  return (paper[section] ?? []).flatMap((id) => byId.get(id) ?? []);
}

export interface Count {
  right: number;
  total: number;
}

export interface TestResult extends Count {
  sections: (Count & { name: string })[];
  /** The kind of question with the smallest share right, unless all were right. */
  weakest?: Count & { type: QuestionType; part: ExamQuestion["part"] };
  missed: ExamQuestion[];
}

export function resultOf(exam: Exam, paper: Paper, answers: Answers): TestResult {
  const count = (questions: ExamQuestion[]): Count => ({ right: questions.filter((q) => answers[q.id] === q.answer).length, total: questions.length });
  const bySection = exam.sections.map((_, i) => sectionQuestions(exam, paper, i));
  const all = bySection.flat();
  const [weakest] = [...new Set(all.map((q) => q.type))]
    .map((type) => {
      const questions = all.filter((q) => q.type === type);
      return { type, part: questions[0].part, ...count(questions) };
    })
    .filter((c) => c.right < c.total)
    .sort((a, b) => a.right / a.total - b.right / b.total);
  return {
    ...count(all),
    sections: bySection.map((questions, i) => ({ name: exam.sections[i].name, ...count(questions) })),
    weakest,
    missed: all.filter((q) => answers[q.id] !== q.answer),
  };
}
