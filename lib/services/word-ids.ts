import { prisma } from "@/lib/db";

/**
 * Some quizzes only know a word by its text. This swaps the text for the dictionary id, so that
 * a word counts once however it was practised. A word spelled the same as another takes the entry
 * from the same level first. Words that are not in the dictionary are left out.
 */
export async function withWordIds<T extends { wordId: string; level: string }>(items: T[]): Promise<T[]> {
  if (items.length === 0) return items;

  const names = items.map((item) => item.wordId);
  const words = await prisma.vocabulary.findMany({
    where: { OR: [{ id: { in: names } }, { word: { in: names } }] },
    select: { id: true, word: true, level: true },
    orderBy: { id: "asc" },
  });
  const ids = new Set(words.map((word) => word.id));

  return items.flatMap((item) => {
    if (ids.has(item.wordId)) return [item];
    const matches = words.filter((word) => word.word === item.wordId);
    const match = matches.find((word) => word.level === item.level) ?? matches[0];
    return match ? [{ ...item, wordId: match.id }] : [];
  });
}
