// Sentences that can be asked by ear: the lines of the stories and the stored dictation sentences. Server only.
import { prisma } from "@/lib/db";
import { storySentences } from "./listening";
import type { DictationSentence } from "./dictation";

export async function findSentences(ids: string[]): Promise<Map<string, DictationSentence>> {
  if (ids.length === 0) return new Map();
  const lines = storySentences();
  const stored = await prisma.dictationExercise.findMany({
    where: { id: { in: ids.filter((id) => !lines.has(id)) } },
    select: { id: true, japanese: true, reading: true, translation: true },
  });
  return new Map([...stored, ...ids.flatMap((id) => lines.get(id) ?? [])].map((s) => [s.id, s]));
}
