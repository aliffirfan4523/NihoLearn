// The Watch page's videos and what a learner already has of their words. Server only.
import { prisma } from "@/lib/db";
import { getKnown } from "@/lib/reviews/server";
import { itemIdsFor } from "@/lib/stories/item-ids";
import type { StoryProgress } from "@/lib/stories/progress";
import { usageKey } from "@/lib/stories/model";
import { videoItemId, videoWords, type Video, type VideoLine, type VideoSummary } from "./model";

const SUMMARY = { id: true, level: true, title: true, maker: true, seconds: true } as const;

/** Easiest first: "N5" sorts after "N1". */
export function listVideos(): Promise<VideoSummary[]> {
  return prisma.video.findMany({ select: SUMMARY, orderBy: [{ level: "desc" }, { createdAt: "asc" }, { id: "asc" }] });
}

export async function getVideo(id: string): Promise<Video | null> {
  const row = await prisma.video.findUnique({ where: { id }, select: { ...SUMMARY, lines: true } });
  return row && { ...row, lines: row.lines as unknown as VideoLine[] };
}

export async function getVideoProgress(userId: string, video: Video): Promise<StoryProgress> {
  const words = videoWords(video.lines);
  const kanji = words.flatMap((w) => w.parts.flatMap((p) => (typeof p === "string" ? [] : [...p.kanji])));
  const rows = await prisma.vocabulary.findMany({
    where: { word: { in: words.flatMap((w) => w.vocab?.word ?? []) } },
    select: { id: true, word: true, reading: true, level: true },
  });
  const itemIds = itemIdsFor(words, rows);
  // Words the list does not have are looked up in this video.
  for (const word of words) {
    const key = usageKey(word);
    if (!rows.some((r) => r.id === itemIds[key])) itemIds[key] = videoItemId(video.id, word);
  }
  const known = await getKnown(userId, { words: [...new Set(Object.values(itemIds))], kanji: [...new Set(kanji)] });
  const keysIn = (ids: ReadonlySet<string>) => Object.keys(itemIds).filter((key) => ids.has(itemIds[key]));
  return { itemIds, inReviews: keysIn(known.inReviews), learned: keysIn(known.learned), knownKanji: [...known.knownKanji] };
}
