// The choices of the mock exam's word and kanji questions.
import readings from "@/lib/data/n5-exam-readings.json";
import { meanTheSame } from "./meaning";
import { pickOptions } from "./steps";

export interface ExamKanji {
  character: string;
  meaning: string;
}

const question = (answer: string, wrong: string[], random: () => number) => ({ answer, options: pickOptions(answer, wrong, random) });

export function examWord(w: { meaning: string[] | string }, all: { meaning: string[] | string }[], random = Math.random) {
  const text = (v: { meaning: string[] | string }) => [v.meaning].flat().join(", ");
  const answer = text(w);
  return question(answer, all.map(text).filter((other) => !meanTheSame(other, answer)), random);
}

export function examKanjiMeaning(k: ExamKanji, all: ExamKanji[], random = Math.random) {
  return question(k.meaning, all.map((o) => o.meaning).filter((other) => !meanTheSame(other, k.meaning)), random);
}

const known = readings as unknown as Record<string, [string, string[]]>;
const hiragana = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

/**
 * The reading comes from the dictionary file, not the Kanji table, whose readings are wrong for many
 * kanji. Wrong choices are other kanji's readings that this one does not also have.
 */
export function examKanjiReading(k: ExamKanji, all: ExamKanji[], random = Math.random) {
  if (!known[k.character]) return examKanjiMeaning(k, all, random);
  const [answer, own] = known[k.character];
  const wrong = all.flatMap((o) => known[o.character]?.[0] ?? []).filter((other) => !own.includes(hiragana(other)));
  return question(answer, wrong, random);
}
