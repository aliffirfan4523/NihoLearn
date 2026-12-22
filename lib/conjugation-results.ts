import type { ConjugationFormKey } from "@/lib/data/conjugation";

/** Correct answers and questions asked, for each verb form that came up in a drill. */
export type ConjugationFormResults = Partial<Record<ConjugationFormKey, [correct: number, asked: number]>>;

/** Adds up the verb form answers saved in the notes of past study sessions. */
export function sumConjugationResults(notes: Array<string | null>): ConjugationFormResults {
  const totals: ConjugationFormResults = {};
  for (const note of notes) {
    for (const [form, [correct, asked]] of Object.entries(readResults(note))) {
      const [oldCorrect, oldAsked] = totals[form as ConjugationFormKey] ?? [0, 0];
      totals[form as ConjugationFormKey] = [oldCorrect + correct, oldAsked + asked];
    }
  }
  return totals;
}

function readResults(note: string | null): ConjugationFormResults {
  try {
    return JSON.parse(note ?? "")?.formResults ?? {};
  } catch {
    return {}; // Notes can also be free text.
  }
}
