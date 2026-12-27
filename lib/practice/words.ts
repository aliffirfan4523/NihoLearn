import { pickOptions, shuffle, type ChoiceStep } from "@/lib/practice/steps";

export interface QuizWord {
  id: string;
  word: string;
  reading: string;
  meaning: string;
}

const firstOf = (list: string) => list.split(/;\s*/)[0];
const senses = (meaning: string) => meaning.toLowerCase().split(/[;,]\s*/).map((sense) => sense.replace(/^to |\(.*?\)/g, "").trim()).filter(Boolean);

/** Whether two words could both answer the same question. */
export function meanTheSame(a: string, b: string): boolean {
  const inA = new Set(senses(a));
  return senses(b).some((sense) => inA.has(sense));
}

const face = (w: QuizWord) => ({ text: firstOf(w.word), reading: firstOf(w.reading) });

export function wordReveal(w: QuizWord): string {
  const { text, reading } = face(w);
  return `${text}${reading === text ? "" : ` (${reading})`} means ${w.meaning.replace(/;\s*/g, ", ")}.`;
}

export const WORD_WAYS: { value: WordWay; label: string }[] = [
  { value: "meaning", label: "Japanese to English" },
  { value: "japanese", label: "English to Japanese" },
];

export type WordWay = "meaning" | "japanese";

export function wordStep(w: QuizWord, others: QuizWord[], way: WordWay, random = Math.random): ChoiceStep {
  const { text, reading } = face(w);
  const usable = others.filter((o) => o.id !== w.id && !meanTheSame(o.meaning, w.meaning) && face(o).text !== text);
  const reveal = wordReveal(w);
  if (way === "meaning") {
    const answer = w.meaning.replace(/;\s*/g, ", ");
    return {
      type: "choice",
      question: "What does it mean?",
      text,
      clue: reading === text ? undefined : reading,
      options: pickOptions(answer, usable.map((o) => o.meaning.replace(/;\s*/g, ", ")), random),
      answer,
      reveal,
    };
  }
  const show = (o: QuizWord) => (face(o).reading === face(o).text ? face(o).text : `${face(o).text}（${face(o).reading}）`);
  return {
    type: "choice",
    question: "How do you say it in Japanese?",
    clue: w.meaning.replace(/;\s*/g, ", "),
    options: pickOptions(show(w), usable.map(show), random),
    optionsAreJapanese: true,
    answer: show(w),
    reveal,
  };
}

/** How alike two readings are, so the wrong answers are worth thinking about. */
function likeness(a: string, b: string): number {
  const shared = [...new Set(a)].filter((c) => b.includes(c)).length;
  return shared * 2 - Math.abs(a.length - b.length);
}

/** Asks how a word written in kanji is read. */
export function readingStep(w: QuizWord, others: QuizWord[], random = Math.random): ChoiceStep {
  const { text, reading } = face(w);
  const alike = [...new Set(shuffle(others, random).map((o) => face(o).reading))]
    .filter((other) => other !== reading && !w.reading.split(/;\s*/).includes(other))
    .sort((a, b) => likeness(reading, b) - likeness(reading, a))
    .slice(0, 3);
  return {
    type: "choice",
    question: "How do you read it?",
    text,
    options: pickOptions(reading, alike, random),
    optionsAreJapanese: true,
    answer: reading,
    reveal: wordReveal(w),
  };
}

export function kanjiMeaningStep(k: { character: string; meaning: string }, others: { character: string; meaning: string }[], random = Math.random): ChoiceStep {
  const answer = k.meaning.replace(/;\s*/g, ", ");
  const usable = others.filter((o) => o.character !== k.character && !meanTheSame(o.meaning, k.meaning));
  return {
    type: "choice",
    question: "What does this kanji mean?",
    text: k.character,
    options: pickOptions(answer, usable.map((o) => o.meaning.replace(/;\s*/g, ", ")), random),
    answer,
    reveal: `${k.character} means ${answer}.`,
  };
}
