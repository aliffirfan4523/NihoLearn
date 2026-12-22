import { pickOptions, shuffle, type ChoiceStep } from "@/lib/practice/steps";

export interface QuizKana {
  character: string;
  romaji: string;
  type: string;
  row: string;
}

export type KanaAsk = "read" | "find" | "listen";

/** Wrong answers come from the picked rows first, so the choices are letters the learner is working on. */
export function kanaRound(picked: QuizKana[], all: QuizKana[], ask: KanaAsk, count: number, random = Math.random): ChoiceStep[] {
  return shuffle(picked, random).slice(0, count).map((k): ChoiceStep => {
    const near = picked.length >= 4 ? picked : all.filter((o) => o.type === k.type);
    // じ and ぢ sound the same, so they are never offered against each other.
    const others = near.filter((o) => soundOf(o) !== soundOf(k));
    const reveal = `${k.character} is ${k.romaji}.`;
    if (ask === "read") {
      return { type: "choice", question: "How do you say it?", text: k.character, options: pickOptions(k.romaji, others.map((o) => o.romaji), random), answer: k.romaji, reveal };
    }
    return {
      type: "choice",
      question: ask === "listen" ? "Which one did you hear?" : `Which one is ${k.romaji}?`,
      sound: ask === "listen" ? k.character : undefined,
      options: pickOptions(k.character, others.map((o) => o.character), random),
      optionsAreJapanese: true,
      answer: k.character,
      reveal,
    };
  });
}

const SAME_SOUND: Record<string, string> = { dji: "ji", dzu: "zu", wo: "o" };
const soundOf = (k: QuizKana) => SAME_SOUND[k.romaji] ?? k.romaji;
