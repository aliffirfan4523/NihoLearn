import { expect, it } from "vitest";
import { lettersIn, ROOM_THINGS } from "./rooms";
import { STREET_IDS, STREETS } from "./shops";

for (const street of STREET_IDS) {
  it(`names every thing on ${street} with letters the learner has met by that house`, () => {
    let known = "";
    for (const shop of STREETS[street]) {
      known += shop.letters.join("");
      for (const { word } of ROOM_THINGS[shop.id]) for (const letter of lettersIn(word)) expect(known, `${word} in ${shop.sign}`).toContain(letter);
    }
  });
}

it("gives a reading in kana for every word in kanji, and only for those", () => {
  for (const { word, reading } of Object.values(ROOM_THINGS).flat()) {
    if (/[一-龠]/.test(word)) expect(reading, word).toMatch(/^[ぁ-ん]+$/);
    else expect(reading, word).toBeUndefined();
  }
});
