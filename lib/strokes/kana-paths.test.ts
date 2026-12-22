import { expect, test } from "vitest";
import { kanaPaths } from "./kana-paths";

// Stroke counts as taught in Japanese schools; a mix-up in the data shows here first.
const COUNTS: Record<number, string> = {
  1: "くしそつてのひへるろんノフヘレ",
  2: "いうえこすちとぬねみめゆよらりれわアイカクコスセソトナニヌハヒマムメヤユラリルワン",
  3: "あおかけさせにはまむもやをウエオキケサシタチツテミモヨロヲ",
  4: "きたなふほネホ",
};

test("covers the 92 basic kana with the taught number of strokes", () => {
  const expected = Object.entries(COUNTS).flatMap(([n, kana]) => [...kana].map((k) => [k, Number(n)]));
  expect(expected).toHaveLength(92);
  expect(expected.map(([k]) => [k, kanaPaths[k]?.length])).toEqual(expected);
});
