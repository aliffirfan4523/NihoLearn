import { jlptLevels, type JlptLevelSlug } from "@/lib/routes";

type StrokeFile = Record<string, string[]>;

const FILES: Record<JlptLevelSlug, () => Promise<{ default: StrokeFile }>> = {
  n5: () => import("@/lib/data/kanji-strokes/n5.json"),
  n4: () => import("@/lib/data/kanji-strokes/n4.json"),
  n3: () => import("@/lib/data/kanji-strokes/n3.json"),
  n2: () => import("@/lib/data/kanji-strokes/n2.json"),
  n1: () => import("@/lib/data/kanji-strokes/n1.json"),
};

/** KanjiVG strokes for every kanji of a level. Server only: the N1 file is 1 MB. */
export async function getKanjiStrokes(level: JlptLevelSlug): Promise<StrokeFile> {
  return (await FILES[level]()).default;
}

/** KanjiVG strokes for a few kanji of any level. Unknown ones are left out. */
export async function findKanjiStrokes(characters: Iterable<string>): Promise<StrokeFile> {
  const found: StrokeFile = {};
  const missing = new Set(characters);
  for (const level of jlptLevels) {
    if (missing.size === 0) break;
    const strokes = await getKanjiStrokes(level);
    for (const character of missing) {
      if (!strokes[character]) continue;
      found[character] = strokes[character];
      missing.delete(character);
    }
  }
  return found;
}

/** The readings are stored as a JSON list, and the two columns repeat each other. */
export function listReadings(...columns: (string | null)[]): string[] {
  const readings = columns.flatMap((column) => {
    try {
      const parsed: unknown = JSON.parse(column ?? "[]");
      return Array.isArray(parsed) ? parsed.filter((r): r is string => typeof r === "string") : [];
    } catch {
      return [];
    }
  });
  return [...new Set(readings)];
}

/** The first kun reading and the first on reading, so a card shows one of each where there are both. */
export const cardReading = (kunyomi: string | null, onyomi: string | null): string =>
  [listReadings(kunyomi)[0], listReadings(onyomi)[0]].filter(Boolean).join("、");
