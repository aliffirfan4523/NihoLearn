import { storyItemId, usageKey, type StoryWord } from "./model";

export interface VocabularyRow {
  id: string;
  word: string;
  reading: string;
  level: string;
}

/** Review item id for each word, by usage key. */
export function itemIdsFor(words: StoryWord[], rows: VocabularyRow[]): Record<string, string> {
  // "N5" sorts after "N1", so the easiest level comes first.
  const easiestFirst = [...rows].sort((a, b) => b.level.localeCompare(a.level));
  return Object.fromEntries(
    words.map((w) => {
      const row =
        w.vocab &&
        easiestFirst.find((r) => r.word === w.vocab!.word && r.reading === w.vocab!.reading);
      return [usageKey(w), row?.id ?? storyItemId(w)];
    })
  );
}
