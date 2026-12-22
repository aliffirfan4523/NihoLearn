import { prisma } from "@/lib/db";
import { unstable_cache } from "next/cache";
import type { VocabProgressItem } from "@/components/vocabulary/VocabProgressView";
import type { ProgressStatus } from "@/types";

export interface StaticVocabDictItem {
  id: string;
  word: string;
  reading: string;
  romaji: string;
  meaning: string[];
  level: string;
  partOfSpeech: string;
  tags: string | null;
}

/**
 * Caches static Vocabulary dictionary items per level for 1 hour.
 */
export const getCachedVocabDictionary = (level: string = "N5", limit: number = 100) =>
  unstable_cache(
    async (): Promise<StaticVocabDictItem[]> => {
      let dbWords: any[] = [];
      try {
        if ((prisma as any).vocabulary) {
          dbWords = await (prisma as any).vocabulary.findMany({
            where: { level },
            orderBy: [{ id: "asc" }],
            take: limit,
          });
        } else {
          dbWords = await prisma.$queryRawUnsafe(
            `SELECT * FROM "Vocabulary" WHERE "level" = $1 ORDER BY "id" ASC LIMIT $2`,
            level,
            limit
          );
        }
      } catch (err) {
        console.error("Failed to query vocab dictionary:", err);
      }

      return (dbWords || []).map((w: any) => {
        let meaningList: string[] = [];
        try {
          meaningList =
            typeof w.meaning === "string"
              ? w.meaning.split(",").map((m: string) => m.trim())
              : Array.isArray(w.meaning)
              ? w.meaning
              : [String(w.meaning || "")];
        } catch {
          meaningList = [String(w.meaning || "")];
        }

        return {
          id: w.id,
          word: w.word,
          reading: w.reading,
          romaji: w.romaji || "",
          meaning: meaningList,
          level: w.level || level,
          partOfSpeech: w.partOfSpeech || "",
          tags: w.tags || null,
        };
      });
    },
    [`vocab-dict-${level}-${limit}`],
    {
      revalidate: 3600, // 1 hour cache
    }
  )();

/** A learner's own progress, read fresh so that new answers show at once. */
async function getUserVocabProgress(userId: string) {
  const rows = await prisma.vocabProgress.findMany({
    where: { userId },
    select: { wordId: true, status: true, notes: true },
  });
  return new Map(rows.map((row) => [row.wordId, row]));
}

/**
 * Returns the words of a level with the learner's progress.
 */
export async function getVocabWithProgress(
  userId?: string | null,
  level: string = "N5",
  limit: number = 100
): Promise<VocabProgressItem[]> {
  const [dict, userMap] = await Promise.all([
    getCachedVocabDictionary(level, limit),
    userId ? getUserVocabProgress(userId) : new Map(),
  ]);

  return dict.map((w) => {
    const progress = userMap.get(w.id);
    return {
      ...w,
      status: (progress?.status ?? "unlearned") as ProgressStatus,
      notes: progress?.notes ?? null,
    };
  });
}
