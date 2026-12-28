import { describe, expect, it } from "vitest";
import { typedVerbStep } from "./conjugate";
import { canType, matchesWord, recallStep } from "./words";

const eat = { id: "1", word: "食べる", reading: "たべる", meaning: "to eat" };
const same = { id: "2", word: "食う", reading: "くう", meaning: "to eat" };
const other = { id: "3", word: "飲む", reading: "のむ", meaning: "to drink" };

describe("typing a word from its meaning", () => {
  const step = recallStep(eat, [eat, same, other]);

  it("takes kanji, kana and English letters", () => {
    for (const typed of ["食べる", "たべる", "タベル", "taberu", " Taberu "]) expect(matchesWord(typed, step), typed).toBe(true);
  });

  it("takes another word that means the same, and no other", () => {
    expect(matchesWord("kuu", step)).toBe(true);
    expect(matchesWord("nomu", step)).toBe(false);
    expect(matchesWord("tabel", step)).toBe(false);
  });

  it("never asks for a pattern that cannot be typed", () => {
    expect(canType({ id: "4", word: "～円", reading: "～えん", meaning: "yen" })).toBe(false);
  });
});

describe("typing a verb form", () => {
  const step = typedVerbStep({ word: "飲む", reading: "のむ", type: "5", english: "to drink" }, "te");

  it("takes the form in kanji, kana or English letters, and not the plain verb", () => {
    for (const typed of ["飲んで", "のんで", "nonde"]) expect(matchesWord(typed, step), typed).toBe(true);
    expect(matchesWord("nomu", step)).toBe(false);
  });
});

describe("typing “can” for a る verb", () => {
  const eats = typedVerbStep({ word: "食べる", reading: "たべる", type: "1", english: "to eat" }, "can");
  const comes = typedVerbStep({ word: "来る", reading: "くる", type: "kuru", english: "to come" }, "can");

  it("takes the textbook form and the spoken one the app teaches", () => {
    for (const typed of ["食べられる", "taberareru", "食べれる", "tabereru"]) expect(matchesWord(typed, eats), typed).toBe(true);
    for (const typed of ["来られる", "来れる", "koreru"]) expect(matchesWord(typed, comes), typed).toBe(true);
  });

  it("does not shorten a う verb or the passive", () => {
    expect(matchesWord("nomareru", typedVerbStep({ word: "飲む", reading: "のむ", type: "5", english: "to drink" }, "can"))).toBe(false);
    expect(matchesWord("食べれる", typedVerbStep({ word: "食べる", reading: "たべる", type: "1", english: "to eat" }, "passive"))).toBe(false);
  });
});
