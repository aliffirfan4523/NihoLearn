// What each game is played with. Server only.
import type { Back } from "@/components/practice/PracticeFrame";
import { prisma } from "@/lib/db";
import { getStageKana, getStageWords, loadPath } from "@/lib/path/server";
import { getStage, type Stage } from "@/lib/path/stages";
import type { QuizKana } from "@/lib/practice/kana";
import type { Query } from "@/lib/practice/links";
import { rareWords, toChainWords, type ChainWord } from "@/lib/practice/shiritori";
import type { QuizWord } from "@/lib/practice/words";

export interface GamePool {
  /** Set when the game is played with one stage only. */
  stage?: Stage;
  kana: QuizKana[];
  words: QuizWord[];
}

/** One stage from the address, or everything up to the learner's current stage. */
export async function getGamePool(user: { id: string; knowsKana: boolean }, stageNumber: Query): Promise<GamePool> {
  const stage = getStage(Number(stageNumber));
  const stages = stage ? [stage] : (await loadPath(user)).filter((s) => s.state !== "ahead").map((s) => s.stage);
  const [kana, words] = await Promise.all([Promise.all(stages.map(getStageKana)), Promise.all(stages.map(getStageWords))]);
  return { stage, kana: kana.flat(), words: words.flat() };
}

/** A game opened from a stage leads back to it. */
export const backFrom = ({ stage }: Pick<GamePool, "stage">): Back =>
  stage ? { href: `/path/${stage.number}`, label: `Back to stage ${stage.number}` } : { href: "/practice", label: "Back to practice" };

/** The beginner list for shiritori, and what Tama falls back on for rare letters. */
export async function getChainWords(): Promise<{ all: ChainWord[]; rare: ChainWord[] }> {
  const ofLevels = async (levels: string[]) =>
    toChainWords(await prisma.vocabulary.findMany({ where: { level: { in: levels } }, orderBy: { id: "asc" }, select: { word: true, reading: true, meaning: true } }));
  const [all, higher] = await Promise.all([ofLevels(["N5"]), ofLevels(["N4", "N3", "N2", "N1"])]);
  return { all, rare: rareWords(all, higher) };
}

export interface Result {
  right: number;
  total: number;
}

/** The learner's finished rounds of one game, from the notes logPractice leaves. */
export async function getResults(userId: string, mode: string): Promise<Result[]> {
  const sessions = await prisma.studySession.findMany({ where: { userId, notes: { startsWith: `{"mode":"${mode}"` } }, orderBy: { createdAt: "asc" }, select: { notes: true } });
  return sessions.flatMap(({ notes }): Result[] => {
    try {
      const { score, total } = JSON.parse(notes!) as { score?: unknown; total?: unknown };
      return typeof score === "number" && typeof total === "number" ? [{ right: score, total }] : [];
    } catch {
      return [];
    }
  });
}

export const mostRight = (results: Result[]): number => Math.max(0, ...results.map((r) => r.right));
