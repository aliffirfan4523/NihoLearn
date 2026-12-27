// A learner's own lists of words. Every call checks that the list is theirs.
import { prisma } from "@/lib/db";

export const MOST_LISTS = 30;
export const MOST_WORDS = 300;
export const NAME_LENGTH = 40;

/** The name as it is kept, or null if there is nothing to call the list. */
export function tidyName(name: unknown): string | null {
  if (typeof name !== "string") return null;
  const tidy = name.replace(/\s+/g, " ").trim();
  return tidy && [...tidy].length <= NAME_LENGTH ? tidy : null;
}

export const getLists = (userId: string) =>
  prisma.wordList.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, select: { id: true, name: true, _count: { select: { words: true } } } });

/** The list and its words, oldest first, or null if it is not theirs. */
export async function getList(userId: string, id: string) {
  const list = await prisma.wordList.findFirst({ where: { id, userId }, include: { words: { orderBy: [{ addedAt: "asc" }, { wordId: "asc" }] } } });
  if (!list) return null;
  const rows = await prisma.vocabulary.findMany({ where: { id: { in: list.words.map((w) => w.wordId) } } });
  const byId = new Map(rows.map((r) => [r.id, r]));
  return { id: list.id, name: list.name, words: list.words.flatMap((w) => byId.get(w.wordId) ?? []) };
}

export async function createList(userId: string, name: string) {
  if ((await prisma.wordList.count({ where: { userId } })) >= MOST_LISTS) return null;
  return prisma.wordList.create({ data: { userId, name }, select: { id: true } });
}

export const renameList = async (userId: string, id: string, name: string) => (await prisma.wordList.updateMany({ where: { id, userId }, data: { name } })).count > 0;

export const deleteList = async (userId: string, id: string) => (await prisma.wordList.deleteMany({ where: { id, userId } })).count > 0;

/** "missing" when the list or the word is not there. Adding a word twice is fine. */
export async function addWord(userId: string, listId: string, wordId: string): Promise<"added" | "missing" | "full"> {
  const [list, word] = await Promise.all([
    prisma.wordList.findFirst({ where: { id: listId, userId }, select: { words: { select: { wordId: true } } } }),
    prisma.vocabulary.findUnique({ where: { id: wordId }, select: { id: true } }),
  ]);
  if (!list || !word) return "missing";
  if (list.words.some((w) => w.wordId === wordId)) return "added";
  if (list.words.length >= MOST_WORDS) return "full";
  await prisma.wordListWord.createMany({ data: [{ listId, wordId }], skipDuplicates: true });
  return "added";
}

export const removeWord = (userId: string, listId: string, wordId: string) => prisma.wordListWord.deleteMany({ where: { listId, wordId, list: { userId } } });
