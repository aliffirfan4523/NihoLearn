import { expect, it } from "vitest";
import { sumConjugationResults } from "@/lib/conjugation-results";

it("adds up answers for each verb form and skips other notes", () => {
  expect(
    sumConjugationResults([
      JSON.stringify({ formResults: { te_form: [1, 2] } }),
      JSON.stringify({ formResults: { te_form: [3, 3], polite: [0, 1] } }),
      JSON.stringify({ score: 5, total: 5 }),
      "my own note",
      null,
    ])
  ).toEqual({ te_form: [4, 5], polite: [0, 1] });
});
