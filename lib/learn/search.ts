// The order of word search results: what was most likely meant comes first.
type Word = { word: string; reading: string; meaning: string };

const parts = (list: string) => list.split(/[;,]\s*/);
/** As typed, without the signs a pattern would read as its own. */
const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Lowest is best: the word itself, then what it means, then a part of either. */
function rank(row: Word, query: string, whole: RegExp) {
  if (parts(row.word).includes(query) || parts(row.reading).includes(query)) return 0;
  // "eat" is what 食べる means: "to eat".
  if (parts(row.meaning.toLowerCase()).some((meant) => meant === query || meant === `to ${query}`)) return 1;
  if (whole.test(row.meaning)) return 2;
  if (row.word.startsWith(query) || row.reading.startsWith(query)) return 3;
  return 4;
}

export function bestFirst<T extends Word>(rows: T[], search: string): T[] {
  const query = search.trim().toLowerCase();
  const whole = new RegExp(`(^|[^a-z])${escaped(query)}($|[^a-z])`, "i");
  const ranked = new Map(rows.map((row) => [row, rank(row, query, whole)]));
  // Sorting keeps the order of equals.
  return [...rows].sort((a, b) => ranked.get(a)! - ranked.get(b)!);
}
