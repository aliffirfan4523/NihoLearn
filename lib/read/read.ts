// Japanese a learner pasted in: split into words with their readings. Server only, and nothing is kept.
import { words as tokenizer } from "@/lib/speech/reading";
import { rubyOf, TEXT_LENGTH, type Piece } from "./read-client";

export { rubyOf, TEXT_LENGTH, type Piece };

const JAPANESE = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;
const KANJI = /\p{Script=Han}/u;
const hiragana = (kana: string) => kana.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
/** Particles, endings and marks: grammar, not words to learn. */
const SKIPPED = new Set(["助詞", "助動詞", "記号", "フィラー"]);

/** The text to read, or null if there is no Japanese in it or too much of it. */
export function tidyText(text: unknown): string | null {
  if (typeof text !== "string") return null;
  const tidy = text.replace(/\r\n?/g, "\n").trim();
  return JAPANESE.test(tidy) && [...tidy].length <= TEXT_LENGTH ? tidy : null;
}

/** One list of pieces for each line that has anything on it. */
export async function splitText(text: string): Promise<Piece[][]> {
  const split = await tokenizer();
  return text
    .split("\n")
    .filter((line) => line.trim())
    .map((line) =>
      split.tokenize(line.trim()).map((token): Piece => {
        const { surface_form: surface, reading, basic_form: base, pos } = token;
        const piece: Piece = { text: surface };
        if (KANJI.test(surface) && reading) piece.reading = hiragana(reading);
        if (JAPANESE.test(surface) && !SKIPPED.has(pos)) piece.base = base && base !== "*" ? base : surface;
        return piece;
      }),
    );
}
