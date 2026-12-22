import { expect, it } from "vitest";
import { kanaMnemonicMap } from "./kana-mnemonics";

const toHiragana = (text: string) => text.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

it("shows each letter in words that contain it", () => {
  for (const [letter, { word, secondaryWord }] of Object.entries(kanaMnemonicMap)) {
    for (const example of [word, secondaryWord?.word].filter((w) => w !== undefined)) {
      expect(toHiragana(example), `${letter} in ${example}`).toContain(toHiragana(letter));
    }
  }
});
