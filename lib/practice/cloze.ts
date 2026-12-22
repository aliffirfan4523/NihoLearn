import { pickOptions, shuffle, type ChoiceStep } from "@/lib/practice/steps";

/** One sentence of a story, as stored in ReadingStory.sentences. */
export interface StorySentence {
  fullEnglish: string;
  tokens: { text: string; furigana?: string; meaning?: string; grammarHint?: string }[];
}

/** Word joiners keep the blank on one line. */
const BLANK = "＿\u2060＿\u2060＿";
const TOO_EASY = new Set(["です", "ます", "は"]);

/** Turns story sentences into "which word fits?" questions, at most one for each sentence. */
export function buildCloze(sentences: StorySentence[], count: number, random = Math.random): ChoiceStep[] {
  const words = (sentence: StorySentence) =>
    sentence.tokens.filter((t) => t.meaning && !t.grammarHint && t.text.length > 1 && !TOO_EASY.has(t.text) && !/name/i.test(t.meaning) && !/[「」。、]/.test(t.text));
  const all = sentences.flatMap(words);

  return shuffle(sentences, random).flatMap((sentence): ChoiceStep[] => {
    const [target] = shuffle(words(sentence), random);
    if (!target) return [];
    const used = new Set(sentence.tokens.map((t) => t.text));
    const others = all.filter((t) => !used.has(t.text) && t.meaning !== target.meaning).map((t) => t.text);
    const at = sentence.tokens.indexOf(target);
    const read = target.furigana && target.furigana !== target.text ? ` (${target.furigana})` : "";
    return [{
      type: "choice",
      question: "Which word fits?",
      text: sentence.tokens.map((t, i) => (i === at ? BLANK : t.text)).join(""),
      clue: sentence.fullEnglish,
      options: pickOptions(target.text, others, random),
      optionsAreJapanese: true,
      answer: target.text,
      reveal: `${target.text}${read} means ${target.meaning}.`,
    }];
  }).slice(0, count);
}
