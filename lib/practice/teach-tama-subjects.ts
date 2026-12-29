// What Tama can be asked to write, from what the learner has learned.
import { canTrace } from "@/lib/strokes";
import { LONGEST_WORD, MOST_STROKES, type Glyph, type Subject } from "./teach-tama";
import type { QuizWord } from "./words";

export interface Learned {
  letters: { character: string; romaji: string }[];
  words: QuizWord[];
  kanji: { character: string; meaning: string; strokes: string[] }[];
}

const firstOf = (list: string) => list.split(/;\s*/)[0];

/**
 * A word is written as usual when every character of it has been learned,
 * in kana when only those have, and left out when neither can be done.
 */
export function subjects({ letters, words, kanji }: Learned): Subject[] {
  const known = new Map<string, Glyph>([
    ...letters.filter((l) => canTrace(l.character)).map((l): [string, Glyph] => [l.character, { character: l.character, name: l.romaji }]),
    ...kanji.filter((k) => k.strokes.length <= MOST_STROKES).map((k): [string, Glyph] => [k.character, { character: k.character, name: firstOf(k.meaning), strokes: k.strokes }]),
  ]);
  const spell = (text: string): Glyph[] | null => {
    const characters = [...text];
    if (characters.length < 2 || characters.length > LONGEST_WORD) return null;
    const glyphs = characters.flatMap((c) => known.get(c) ?? []);
    return glyphs.length === characters.length ? glyphs : null;
  };

  const spelled = new Map<string, Subject>();
  for (const w of words) {
    const reading = firstOf(w.reading);
    const glyphs = spell(firstOf(w.word)) ?? spell(reading);
    if (!glyphs) continue;
    const text = glyphs.map((g) => g.character).join("");
    const sound = text === reading ? "" : ` (${reading})`;
    spelled.set(text, { kind: "word", said: `“${firstOf(w.meaning)}”${sound}`, text, glyphs });
  }

  return [
    ...[...known.values()].map((glyph): Subject => ({
      kind: glyph.strokes ? "kanji" : "letter",
      said: glyph.strokes ? `the kanji for “${glyph.name}”` : glyph.name,
      text: glyph.character,
      glyphs: [glyph],
    })),
    ...spelled.values(),
  ];
}
