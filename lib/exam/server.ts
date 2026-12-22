import type { PracticeQuestion } from "@/components/exam/ExamRound";
import { grammarByLevel } from "@/lib/data/grammar";
import { prisma } from "@/lib/db";
import type { Exam, ExamQuestion, Part } from "@/lib/exam/types";
import { shuffle } from "@/lib/practice/steps";

export const PRACTICE_SIZE = 10;

const lessons = new Map(Object.entries(grammarByLevel).flatMap(([level, points]) => points.map((p) => [p.id, { title: p.title, href: `/${level}/grammar#${p.id}` }])));

/** Up to ten questions of one part, without those kept for the test. Questions about one text stay together. */
export async function getPractice(userId: string, exam: Exam, part: Part): Promise<PracticeQuestion[]> {
  const groups = new Map<string, ExamQuestion[]>();
  for (const q of exam.questions.filter((q) => q.part === part && !q.testOnly)) groups.set(q.passage ?? q.id, [...(groups.get(q.passage ?? q.id) ?? []), q]);
  const picked: ExamQuestion[] = [];
  for (const group of shuffle([...groups.values()])) if (picked.length + group.length <= PRACTICE_SIZE) picked.push(...group);

  const words = await prisma.vocabulary.findMany({
    where: { word: { in: picked.flatMap((q) => q.word ?? []) } },
    orderBy: { id: "asc" },
    select: { id: true, word: true, meaning: true },
  });
  const started = new Set(
    (await prisma.reviewItem.findMany({ where: { userId, kind: "word", itemId: { in: words.map((w) => w.id) } }, select: { itemId: true } })).map((r) => r.itemId),
  );
  return picked.map((q) => {
    const word = words.find((w) => w.word === q.word);
    return {
      ...q,
      offer: word && !started.has(word.id) ? { itemId: word.id, text: `${word.word} ${word.meaning}` } : undefined,
      lesson: q.point ? lessons.get(q.point) : undefined,
    };
  });
}
