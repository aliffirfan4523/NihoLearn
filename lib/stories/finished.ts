import { prisma } from "@/lib/db";

/** The best answers a learner has given to each story's questions. */
export type FinishedStories = Record<string, { score: number; total: number }>;

/** Read back from the study sessions that the questions at the end of a story write (components/stories/StoryQuiz.tsx). */
export function finishedFrom(notes: (string | null)[]): FinishedStories {
  const best: FinishedStories = {};
  for (const note of notes) {
    try {
      const { storyId, score, total } = JSON.parse(note ?? "") as Record<string, unknown>;
      if (typeof storyId !== "string" || typeof score !== "number" || typeof total !== "number" || total < 1) continue;
      if (!best[storyId] || score / total > best[storyId].score / best[storyId].total) best[storyId] = { score, total };
    } catch {
      // A session written some other way says nothing about a story.
    }
  }
  return best;
}

export async function getFinishedStories(userId: string): Promise<FinishedStories> {
  const sessions = await prisma.studySession.findMany({
    where: { userId, notes: { contains: '"storyId"' } },
    select: { notes: true },
  });
  return finishedFrom(sessions.map((session) => session.notes));
}

/** The next story at the same level that is not finished, going round to the start of the shelf. */
export function nextStory<T extends { id: string; level: string }>(list: T[], current: T, finished: FinishedStories): T | null {
  const shelf = list.filter((story) => story.level === current.level);
  const at = shelf.findIndex((story) => story.id === current.id);
  return [...shelf.slice(at + 1), ...shelf.slice(0, at)].find((story) => !finished[story.id]) ?? null;
}
