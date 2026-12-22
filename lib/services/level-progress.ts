import { prisma } from "@/lib/db";
import { withWordIds } from "@/lib/services/word-ids";

const JLPT_LEVELS = ["N5", "N4", "N3", "N2", "N1"] as const;

export interface LevelProgress {
  level: string;
  vocabMastered: number;
  vocabTotal: number;
  kanjiMastered: number;
  kanjiTotal: number;
  grammarMastered: number;
  grammarTotal: number;
}

/**
 * What a learner has mastered in each JLPT level, against what the app really holds.
 * Mastered rows are matched to the content, so a row for something the app doesn't list
 * can't push a level past its total.
 */
export async function getLevelProgress(userId: string): Promise<LevelProgress[]> {
  const where = { userId, status: "mastered" };
  const [masteredWords, masteredKanji, masteredGrammar] = await Promise.all([
    prisma.vocabProgress
      .findMany({ where, select: { wordId: true, level: true } })
      .then(withWordIds)
      .then((rows) => rows.map((row) => row.wordId)),
    prisma.kanjiProgress.findMany({ where, select: { kanjiId: true } }).then((rows) => rows.map((row) => row.kanjiId)),
    prisma.grammarProgress
      .findMany({ where, select: { grammarId: true } })
      .then((rows) => rows.map((row) => row.grammarId)),
  ]);

  const [vocab, vocabDone, kanji, kanjiDone, grammar, grammarDone] = await Promise.all([
    prisma.vocabulary.groupBy({ by: ["level"], _count: true }),
    prisma.vocabulary.groupBy({ by: ["level"], where: { id: { in: masteredWords } }, _count: true }),
    prisma.kanji.groupBy({ by: ["jlpt"], _count: true }),
    prisma.kanji.groupBy({ by: ["jlpt"], where: { character: { in: masteredKanji } }, _count: true }),
    prisma.grammarLesson.groupBy({ by: ["level"], _count: true }),
    prisma.grammarLesson.groupBy({ by: ["level"], where: { id: { in: masteredGrammar } }, _count: true }),
  ]);

  const byLevel = (rows: Array<{ level: string; _count: number }>, level: string) =>
    rows.find((row) => row.level === level)?._count ?? 0;
  const byJlpt = (rows: Array<{ jlpt: string; _count: number }>, level: string) =>
    rows.find((row) => row.jlpt === level)?._count ?? 0;

  return JLPT_LEVELS.map((level) => ({
    level,
    vocabMastered: byLevel(vocabDone, level),
    vocabTotal: byLevel(vocab, level),
    kanjiMastered: byJlpt(kanjiDone, level),
    kanjiTotal: byJlpt(kanji, level),
    grammarMastered: byLevel(grammarDone, level),
    grammarTotal: byLevel(grammar, level),
  }));
}
