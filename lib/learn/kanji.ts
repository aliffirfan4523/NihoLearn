import type { JlptLevelSlug } from "@/lib/routes";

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
