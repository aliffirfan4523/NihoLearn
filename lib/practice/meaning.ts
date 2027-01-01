// Telling apart meanings as the word and kanji lists write them: "to meet, to see", "cold (things, people)".

/** The separate meanings, without the notes in brackets. */
function senses(meaning: string): string[] {
  return meaning
    .toLowerCase()
    .replace(/\([^)]*\)/g, "")
    .split(/[;,]/)
    .map((sense) => sense.trim().replace(/^(to be |to |a |an |the )/, "").replace(/[.!?~～]/g, "").trim())
    .filter((sense) => sense && sense !== "etc");
}

/** Whether two words could both answer the same question. Used to leave one out of the other's choices. */
export function meanTheSame(a: string, b: string): boolean {
  const inA = new Set(senses(a));
  return senses(b).some((sense) => inA.has(sense));
}

const plain = (meaning: string) => meaning.toLowerCase().replace(/;/g, ",").trim();

/**
 * Whether a word with the second meaning is also right when the first is asked. Stricter than
 * meanTheSame: it must cover everything asked, and a note in brackets ("cold (weather)") must match.
 */
export function alsoRight(asked: string, other: string): boolean {
  if (plain(asked) === plain(other)) return true;
  if (/\(/.test(asked)) return false;
  const has = new Set(senses(other));
  const wanted = senses(asked);
  return wanted.length > 0 && wanted.every((sense) => has.has(sense));
}
