/** Which of the replies on the screen the learner said, going by what the browser thinks it heard. */

export interface Reply {
  japanese: string;
  /** Whether it answers what was asked. */
  fits: boolean;
}

/** How alike a misheard reply must be, and how far ahead of the next one, to count. */
const CLOSE = 0.75;
const AHEAD = 0.15;

/** Kana only, so that punctuation, spaces and the two syllabaries do not count. */
export const soundOf = (text: string) =>
  text
    .normalize("NFKC")
    .replace(/[ァ-ヶ]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60))
    .replace(/[^\p{L}\p{N}ー]/gu, "");

/** 1 for the same text, 0 for nothing in common: one less for every letter to add, drop or change. */
export function likeness(a: string, b: string): number {
  if (a === b) return 1;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return 1 - row[b.length] / Math.max(a.length, b.length);
}

/**
 * The reply that was said, or null when it cannot be told. A browser gives several guesses at what it heard, the
 * likeliest first, and the first one that points to a reply decides. Each guess can come written more than one way.
 */
export function replySaid(guesses: string[][], replies: Reply[]): number | null {
  for (const guess of guesses) {
    const found = pointedAt(guess, replies);
    if (found !== null) return found;
  }
  return null;
}

/** A reply that does not fit is only taken word for word: the browser mishears, and nobody should lose a talk to that. */
function pointedAt(heard: string[], replies: Reply[]): number | null {
  const said = heard.map(soundOf).filter(Boolean);
  if (!said.length || !replies.length) return null;
  const ranked = replies
    .map((reply, i) => ({ i, fits: reply.fits, score: Math.max(...said.map((text) => likeness(text, soundOf(reply.japanese)))) }))
    .sort((a, b) => b.score - a.score);
  const [first, second] = ranked;
  const ahead = first.score - (second?.score ?? 0);
  if (first.score === 1) return ahead > 0 ? first.i : null;
  return first.fits && first.score >= CLOSE && ahead >= AHEAD ? first.i : null;
}

/** Whether there is anything a reading is needed for: kanji or figures. */
export const needsReading = (text: string) => /[\p{Script=Han}\p{N}々]/u.test(text);
