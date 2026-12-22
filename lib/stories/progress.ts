import { prisma } from "@/lib/db";
import { getKnown } from "@/lib/reviews/server";
import { itemIdsFor } from "./item-ids";
import { storyWords, usageKey, type Story } from "./model";

/** What this learner already has, keyed the way the stories key their words. */
export interface StoryProgress {
  /** Review item id for each word. */
  itemIds: Record<string, string>;
  inReviews: string[];
  learned: string[];
  knownKanji: string[];
}

export async function getStoryProgress(userId: string, list: Story[]): Promise<StoryProgress> {
  const words = list.flatMap(storyWords);
  const kanji = words.flatMap((w) => w.parts.flatMap((p) => (typeof p === "string" ? [] : p.kanji)));
  const rows = await prisma.vocabulary.findMany({
    where: { word: { in: words.flatMap((w) => w.vocab?.word ?? []) } },
    select: { id: true, word: true, reading: true, level: true },
  });
  const itemIds = itemIdsFor(words, rows);
  const known = await getKnown(userId, {
    words: [...new Set(Object.values(itemIds))],
    kanji: [...new Set(kanji)],
  });
  const keysIn = (ids: ReadonlySet<string>) =>
    [...new Set(words.map(usageKey))].filter((key) => ids.has(itemIds[key]));

  return {
    itemIds,
    inReviews: keysIn(known.inReviews),
    learned: keysIn(known.learned),
    knownKanji: [...known.knownKanji],
  };
}
