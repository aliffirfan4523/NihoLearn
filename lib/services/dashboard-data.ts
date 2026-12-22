import { prisma } from "@/lib/db";
import { getLevelProgress } from "@/lib/services/level-progress";

/** Everything the home page shows. Read fresh each time, so new answers count at once. */
export async function getDashboardData(userId: string) {
  const [masteredKana, allKana, allSessions, jlpt] = await Promise.all([
    prisma.kanaProgress.findMany({
      where: { userId, status: "mastered" },
      select: { kanaId: true },
    }),
    prisma.kana.findMany({ orderBy: [{ type: "asc" }, { row: "asc" }, { id: "asc" }] }),
    prisma.studySession.findMany({ where: { userId }, orderBy: { date: "desc" } }),
    getLevelProgress(userId),
  ]);

  return { masteredKanaIds: masteredKana.map((row) => row.kanaId), allKana, allSessions, jlpt };
}
