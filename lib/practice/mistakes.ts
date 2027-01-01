// "My mistakes": what was missed lately and not yet put right. Server only.
import { prisma } from "@/lib/db";
import { n5Grammar } from "@/lib/data/n5-grammar";
import { findSentences } from "@/lib/practice/heard";
import { findWords, type Clock } from "@/lib/reviews/server";
import { canTrace, type MistakeKind } from "@/lib/strokes";

/** Right answers in a row, after the last miss, that take something off the list. */
export const RIGHT_TO_CLEAR = 2;
/** A miss older than this is forgotten. */
export const KEPT_DAYS = 90;

export interface Mistake {
  kind: "kana" | "word" | "kanji" | "grammar" | "sentence";
  itemId: string;
  /** The letter, word, kanji or sentence itself, or a grammar point's name. */
  text: string;
  /** How a letter, word or sentence sounds. Empty for kanji and grammar. */
  reading: string;
  /** Empty for letters. */
  meaning: string;
  /** JLPT level of a kanji. */
  level: string | null;
  misses: number;
  /** Right answers since the last miss. */
  fixed: number;
  /** The most common kind of stroke slip. */
  mistake: MistakeKind | null;
}

interface Row {
  kind: Mistake["kind"];
  itemId: string;
  misses: number;
  fixed: number;
  mistake: MistakeKind | null;
}

const first = (list: string) => list.split(/;\s*/)[0];

/**
 * What was missed: letters and kanji from memory, words, grammar gaps and
 * sentences heard, the most often missed first. Tracing over the guide does not count either way.
 */
export async function getMistakes(userId: string, { now }: Clock): Promise<Mistake[]> {
  const since = new Date(now.getTime() - KEPT_DAYS * 86_400_000);
  const rows = await prisma.$queryRaw<Row[]>`
    WITH tried AS (
      SELECT "kind", "itemId", "correct", "mistake", "createdAt",
        max("createdAt") FILTER (WHERE NOT "correct") OVER (PARTITION BY "kind", "itemId") AS missed_at
      FROM "Answer"
      WHERE "userId" = ${userId} AND "mode" IN ('write', 'read') AND "createdAt" >= ${since}
    )
    SELECT "kind", "itemId",
      count(*) FILTER (WHERE NOT "correct")::int AS misses,
      count(*) FILTER (WHERE "correct" AND "createdAt" > missed_at)::int AS fixed,
      mode() WITHIN GROUP (ORDER BY "mistake") FILTER (WHERE NOT "correct") AS mistake
    FROM tried
    GROUP BY "kind", "itemId"
    HAVING count(*) FILTER (WHERE NOT "correct") > 0
      AND count(*) FILTER (WHERE "correct" AND "createdAt" > missed_at) < ${RIGHT_TO_CLEAR}
    ORDER BY misses DESC, max(missed_at) DESC, "itemId"`;
  if (rows.length === 0) return [];

  const idsOf = (kind: Mistake["kind"]) => rows.filter((r) => r.kind === kind).map((r) => r.itemId);
  const [kana, words, kanji, sentences] = await Promise.all([
    prisma.kana.findMany({ where: { id: { in: idsOf("kana") } }, select: { id: true, character: true, romaji: true } }),
    findWords(idsOf("word")),
    prisma.kanji.findMany({ where: { character: { in: idsOf("kanji") } }, select: { character: true, meaning: true, jlpt: true } }),
    findSentences(idsOf("sentence")),
  ]);
  const letters = new Map(kana.filter((k) => canTrace(k.character)).map((k) => [k.id, k]));
  const kanjiByCharacter = new Map(kanji.map((k) => [k.character, k]));

  // Something that has left the app since it was answered is left out.
  return rows.flatMap((row): Mistake[] => {
    if (row.kind === "kana") {
      const letter = letters.get(row.itemId);
      return letter ? [{ ...row, text: letter.character, reading: letter.romaji, meaning: "", level: null }] : [];
    }
    if (row.kind === "word") {
      const word = words.get(row.itemId);
      return word ? [{ ...row, text: first(word.text), reading: first(word.reading), meaning: first(word.meaning), level: null }] : [];
    }
    if (row.kind === "grammar") {
      const point = n5Grammar.find((p) => p.id === row.itemId);
      return point ? [{ ...row, text: point.title, reading: "", meaning: point.meaning, level: null }] : [];
    }
    if (row.kind === "sentence") {
      const line = sentences.get(row.itemId);
      return line ? [{ ...row, text: line.japanese, reading: line.reading, meaning: line.translation, level: null }] : [];
    }
    const found = kanjiByCharacter.get(row.itemId);
    return found ? [{ ...row, text: found.character, reading: "", meaning: found.meaning.replace(/;\s*/g, ", "), level: found.jlpt }] : [];
  });
}
