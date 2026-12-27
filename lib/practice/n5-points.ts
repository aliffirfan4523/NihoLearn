// A quiz on the N5 grammar points. Each question is one of the point's own example sentences with the point taken out.
import { n5Grammar } from "@/lib/data/n5-grammar";
import { pickOptions, shuffle, type ChoiceStep } from "./steps";

/** For each point, what to take out of each example and what else to offer. Nothing offered may also fit. */
export const GAPS: Record<string, [answer: string, wrong: [string, string, string]][]> = {
  n5_g001: [["は", ["を", "で", "に"]], ["は", ["を", "で", "に"]]],
  n5_g002: [["じゃないです", ["です", "ます", "ましょう"]], ["ではありません", ["です", "でした", "ましょう"]]],
  n5_g003: [["が", ["を", "で", "へ"]], ["が", ["を", "に", "で"]]],
  n5_g004: [["を", ["に", "で", "へ"]], ["を", ["に", "で", "へ"]]],
  // へ would be right as well, so it is never offered here.
  n5_g005: [["に", ["を", "で", "と"]], ["に", ["を", "で", "へ"]]],
  n5_g006: [["で", ["に", "へ", "が"]], ["で", ["に", "へ", "が"]]],
  n5_g007: [["と", ["を", "で", "へ"]], ["と", ["を", "で", "へ"]]],
  n5_g008: [["も", ["を", "に", "で"]], ["も", ["で", "に", "へ"]]],
  n5_g009: [["の", ["を", "に", "で"]], ["の", ["を", "に", "へ"]]],
  n5_g010: [["いる", ["より", "です", "ましょう"]], ["いる", ["より", "です", "ましょう"]]],
  n5_g011: [["たい", ["ます", "ません", "ました"]], ["たい", ["ます", "ましょう", "ました"]]],
  n5_g012: [["ません", ["ます", "ました", "ましょう"]], ["ません", ["ます", "ました", "ましょう"]]],
  n5_g013: [["ましょう", ["ます", "ません", "ました"]], ["ましょう", ["ます", "ません", "ました"]]],
  n5_g014: [["から", ["より", "を", "に"]], ["から", ["より", "を", "に"]]],
  n5_g015: [["より", ["から", "まで", "を"]], ["より", ["から", "まで", "を"]]],
};

export const GAP = "＿＿";

/** A round over all the points, or only over the ones asked for. */
export function pointRound(length = 10, random = Math.random, only?: string[]): ChoiceStep[] {
  const questions = n5Grammar.filter((point) => !only || only.includes(point.id)).flatMap((point) =>
    (GAPS[point.id] ?? []).map(([answer, wrong], i) => ({ point, example: point.examples[i], answer, wrong })),
  );
  return shuffle(questions, random)
    .slice(0, length)
    .map(({ point, example, answer, wrong }): ChoiceStep => ({
      type: "choice",
      question: "What goes in the gap?",
      text: example.japanese.replace(answer, GAP),
      clue: example.english,
      options: pickOptions(answer, wrong, random),
      optionsAreJapanese: true,
      answer,
      reveal: `${example.japanese} (${example.reading}) ${point.title}: ${point.meaning}.`,
      save: { kind: "grammar", itemId: point.id },
    }));
}
