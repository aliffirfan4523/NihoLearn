import { expect, it } from "vitest";
import { ROOM_THINGS } from "./rooms";
import { HIRAGANA_SHOPS } from "./shops";

it("names every thing with letters the learner has met by that house", () => {
  let known = "";
  for (const shop of HIRAGANA_SHOPS) {
    known += shop.letters.join("");
    for (const { word } of ROOM_THINGS[shop.id]) for (const letter of word) expect(known, `${word} in ${shop.sign}`).toContain(letter);
  }
});
