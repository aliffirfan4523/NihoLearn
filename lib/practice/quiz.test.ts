import { describe, expect, it } from "vitest";
import { answer, cardOf, isOver, newGame, target, tick, type Card } from "./falling";
import { kanaRound } from "./kana";
import { matchesReading } from "./typing";
import { meanTheSame, readingStep, wordStep } from "./words";

const word = (id: string, text: string, reading: string, meaning: string) => ({ id, word: text, reading, meaning });
const WORDS = [
  word("1", "水", "みず", "water"), word("2", "本", "ほん", "book"), word("3", "犬", "いぬ", "dog"), word("4", "猫", "ねこ", "cat"),
  word("5", "話す", "はなす", "to speak"), word("6", "しゃべる", "しゃべる", "to talk; to speak"), word("7", "水着", "みずぎ", "swimsuit"),
];

describe("words", () => {
  it("never offer another word that also fits", () => {
    expect(meanTheSame("to speak", "to talk; to speak")).toBe(true);
    expect(meanTheSame("book", "dog")).toBe(false);
    for (let i = 0; i < 30; i++) {
      expect(wordStep(WORDS[4], WORDS, "japanese").options).not.toContain("しゃべる");
      expect(wordStep(WORDS[4], WORDS, "meaning").options).not.toContain("to talk, to speak");
    }
  });

  it("ask in both directions", () => {
    expect(wordStep(WORDS[0], WORDS, "meaning")).toMatchObject({ text: "水", clue: "みず", answer: "water" });
    const step = wordStep(WORDS[0], WORDS, "japanese");
    expect(step).toMatchObject({ clue: "water", answer: "水（みず）" });
    expect(step.text).toBeUndefined();
  });

  it("offer readings that look alike", () => {
    const { options, clue } = { clue: undefined, ...readingStep(WORDS[0], WORDS) };
    expect(options).toContain("みずぎ");
    expect(new Set(options).size).toBe(4);
    expect(clue).toBeUndefined();
  });
});

describe("kana quiz", () => {
  const kana = (character: string, romaji: string) => ({ character, romaji, type: "hiragana", row: "x" });
  it("never offers a wrong letter that sounds like the right one", () => {
    const rows = [kana("じ", "ji"), kana("ぢ", "dji"), kana("ず", "zu"), kana("づ", "dzu"), kana("か", "ka"), kana("き", "ki")];
    for (let i = 0; i < 30; i++) {
      for (const { options, answer } of kanaRound(rows, rows, "listen", 20)) {
        if (answer === "じ") expect(options).not.toContain("ぢ");
        if (answer === "づ") expect(options).not.toContain("ず");
      }
    }
  });

  it("still gives four choices for one short row", () => {
    const all = [kana("や", "ya"), kana("ゆ", "yu"), kana("よ", "yo"), kana("か", "ka"), kana("き", "ki")];
    for (const step of kanaRound(all.slice(0, 3), all, "read", 20)) expect(step.options).toHaveLength(4);
  });
});

describe("typing a reading", () => {
  it("takes kana and common spellings", () => {
    expect(matchesReading("mizu", "みず")).toBe(true);
    expect(matchesReading("みず", "みず")).toBe(true);
    expect(matchesReading("gakkou", "がっこう")).toBe(true);
    expect(matchesReading("ko-hi-", "コーヒー")).toBe(true);
    expect(matchesReading("si", "shi")).toBe(true);
    expect(matchesReading("mi", "みず")).toBe(false);
    expect(matchesReading("", "みず")).toBe(false);
  });
});

describe("falling words", () => {
  const card = (text: string): Card => ({ text, reading: text, options: ["a", "b"], answer: "a", reveal: text, lane: 0 });
  const start = () => newGame([card("一"), card("二"), card("三")], 10);

  it("asks about the lowest word", () => {
    const game = tick(start(), 5);
    expect(game.falling).toHaveLength(2);
    expect(cardOf(game, target(game)!).text).toBe("一");
  });

  it("counts a catch once, and a wrong answer costs a heart", () => {
    const game = start();
    const caught = answer(game, game.falling[0], true);
    expect(caught).toMatchObject({ caught: 1, hearts: 3 });
    expect(answer(caught, game.falling[0], true)).toBe(caught);
    expect(answer(game, game.falling[0], false)).toMatchObject({ caught: 0, hearts: 2 });
  });

  it("ends after three words land, and never leaves the sky empty", () => {
    let game = start();
    for (let i = 0; i < 1000 && !isOver(game); i++) {
      expect(game.falling.length).toBeGreaterThan(0);
      game = tick(game, 0.1);
    }
    expect(isOver(game)).toBe(true);
    expect(game.missed.map((c) => c.text)).toEqual(["一", "二", "三"]);
  });
});
