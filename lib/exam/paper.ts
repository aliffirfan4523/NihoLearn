import type { Exam, ExamQuestion, QuestionType } from "@/lib/exam/types";
import { shuffle } from "@/lib/practice/steps";

/** The question ids of one test, by section. */
export type Paper = string[][];
export type Answers = Record<string, number>;

/** How often this learner has had each question, by id. */
export type Seen = Record<string, number>;

/**
 * Picks the questions of a test, kind by kind. Questions the learner has had least often come first, so a second test
 * repeats as few as possible. A text keeps its questions together, except the last one picked when not all of them fit.
 */
export function drawTest(exam: Exam, seen: Seen = {}, random = Math.random): Paper {
  return exam.sections.map((section) =>
    Object.entries(section.counts).flatMap(([type, count]) => {
      const all = exam.questions.filter((q) => q.type === type);
      const groups = new Map<string, ExamQuestion[]>();
      for (const q of all) groups.set(q.passage ?? q.id, [...(groups.get(q.passage ?? q.id) ?? []), q]);
      const times = (group: ExamQuestion[]) => Math.max(...group.map((q) => seen[q.id] ?? 0));
      const picked = new Set(shuffle([...groups.values()], random).sort((a, b) => times(a) - times(b)).flat().slice(0, count));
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
