// New words and kanji for N4 to N1. Server only.
import { prisma } from "@/lib/db";
import { findKanjiStrokes } from "@/lib/learn/kanji";
import type { NewItem } from "@/lib/path/progress";
import { weave, type BeyondLevel } from "./order";

export interface LevelItem extends NewItem {
  level: BeyondLevel;
}

// The most common kanji of each level first. The list does not change while the server runs.
const kanjiOrders = new Map<BeyondLevel, Promise<string[]>>();

function kanjiOrder(level: BeyondLevel): Promise<string[]> {
  let order = kanjiOrders.get(level);
  if (!order) {
    order = prisma.kanji
      .findMany({ where: { jlpt: level }, select: { character: true }, orderBy: [{ frequency: { sort: "asc", nulls: "last" } }, { character: "asc" }] })
      .then(async (rows) => {
        const strokes = await findKanjiStrokes(rows.map((r) => r.character));
        return rows.map((r) => r.character).filter((character) => strokes[character]);
      })
      .catch((error) => {
        kanjiOrders.delete(level);
        throw error;
      });
    kanjiOrders.set(level, order);
  }
  return order;
}

/** Words in a fixed, mixed order. Endings and counters such as "～かい" are left out. */
async function newWordIds(level: BeyondLevel, skip: string[], count: number): Promise<string[]> {
  const rows = await prisma.$queryRaw<Array<{ id: string }>>`
    SELECT "id" FROM "Vocabulary"
    WHERE "level" = ${level} AND "word" NOT LIKE '%～%' AND NOT ("id" = ANY(${skip}))
    ORDER BY md5("id") LIMIT ${count}`;
  return rows.map((r) => r.id);
}

/**
 * The next `count` items not started yet, from the first of these levels that
 * still has some. Kanji are only for learners whose daily lesson includes them.
 */
export async function loadLevelItems(levels: BeyondLevel[], started: ReadonlySet<string>, count: number, withKanji: boolean): Promise<LevelItem[]> {
  const skip = [...started];
  const found: LevelItem[] = [];
  for (const level of levels) {
    const room = count - found.length;
    if (room <= 0) break;
    const [words, kanji] = await Promise.all([
      newWordIds(level, skip, room),
      withKanji ? kanjiOrder(level) : [],
    ]);
    const items = weave<LevelItem>(
      words.map((itemId) => ({ kind: "word", itemId, level })),
      kanji.filter((character) => !started.has(character)).slice(0, room).map((itemId) => ({ kind: "kanji", itemId, level })),
    );
    found.push(...items.slice(0, room));
  }
  return found;
}
