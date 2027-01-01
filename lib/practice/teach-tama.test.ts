import { describe, expect, it } from "vitest";
import { kanaPaths } from "@/lib/strokes";
import n5 from "@/lib/data/kanji-strokes/n5.json";
import { attempts, explain, pathsOf, ROUND, startOf, writingOrder, type Subject } from "./teach-tama";
import { subjects } from "./teach-tama-subjects";

const letters = Object.keys(kanaPaths).map((character) => ({ character, romaji: character }));
const only = (characters: string) => subjects({ letters: letters.filter((l) => characters.includes(l.character)), words: [], kanji: [] });
const strokes = n5 as Record<string, string[]>;
const kanji = ["人", "一", "日", "山", "川"].map((character) => ({ character, meaning: `${character}; other`, strokes: strokes[character] }));
const word = (w: string, reading: string, meaning: string) => ({ id: w, word: w, reading, meaning });

/** The same numbers every run. */
function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

describe("teach Tama", () => {
  const all = subjects({ letters, words: [word("ねこ", "ねこ", "cat"), word("山", "やま", "mountain"), word("人々", "ひとびと", "people")], kanji });

  it("writes every stroke once, and goes wrong only the way and only where it says", () => {
    const random = seeded(7);
    for (let i = 0; i < 400; i++) {
      for (const a of attempts(all, random)) {
        a.glyphs.forEach((glyph, at) => {
          const order = writingOrder(a, at);
          expect([...order].sort((x, y) => x - y)).toEqual(pathsOf(glyph).map((_, n) => n));
          expect(order.some((stroke, n) => stroke !== n)).toBe(a.mark === "order" && at === a.at);
        });
        expect(a.backwards !== null).toBe(a.mark === "direction");
      }
    }
  });

  it("asks six different letters, two of each kind", () => {
    const round = attempts(only("あいうえおか"), seeded(3));
    expect(new Set(round.map((a) => a.text)).size).toBe(ROUND);
    for (const mark of ["right", "order", "direction"]) expect(round.filter((a) => a.mark === mark)).toHaveLength(2);
  });

  it("takes letters, kanji and words in turn once there are all three", () => {
    const many = subjects({ letters, words: ["ねこ", "いぬ", "うみ"].map((w) => word(w, w, w)), kanji });
    const round = attempts(many, seeded(9));
    for (const kind of ["letter", "kanji", "word"]) expect(round.filter((a) => a.kind === kind)).toHaveLength(2);
  });

  it("writes a word only in characters that were learned, in kana when the kanji were not", () => {
    const learned = subjects({
      letters: letters.filter((l) => "やまねこ".includes(l.character)),
      words: [word("山", "やま", "mountain"), word("猫", "ねこ", "cat"), word("犬", "いぬ", "dog"), word("きょう", "きょう", "today")],
      kanji: [],
    }).filter((s) => s.kind === "word");
    expect(learned.map((s) => [s.text, s.said])).toEqual([["やま", "“mountain”"], ["ねこ", "“cat”"]]);
    const written = subjects({ letters, words: [word("山川", "やまかわ", "mountains and rivers")], kanji }).filter((s) => s.kind === "word");
    expect(written.map((s) => [s.text, s.said])).toEqual([["山川", "“mountains and rivers” (やまかわ)"]]);
  });

  it("never swaps or turns round the small marks", () => {
    const random = seeded(11);
    const voiced = only("がぎぐげございぱぴ");
    for (let i = 0; i < 200; i++) {
      for (const a of attempts(voiced, random)) {
        const parts = a.text.normalize("NFD");
        const marks = parts.includes("\u309A") ? 1 : parts.includes("\u3099") ? 2 : 0;
        const first = kanaPaths[a.text].length - marks;
        expect(a.order.slice(first)).toEqual(a.order.map((_, n) => n).slice(first));
        if (a.backwards !== null) expect(a.backwards).toBeLessThan(first);
      }
    }
  });

  it("a one-stroke letter cannot have the wrong order", () => {
    const random = seeded(5);
    for (let i = 0; i < 50; i++) for (const a of attempts(only("しつくへ"), random)) expect(a.mark).not.toBe("order");
  });

  it("starts a turned stroke at its far end and says what happened", () => {
    const subject: Subject = only("い")[0];
    const glyph = subject.glyphs[0];
    expect(startOf(glyph, 0, true)).not.toEqual(startOf(glyph, 0));
    const a = { ...subject, mark: "direction" as const, at: 0, order: [0, 1], backwards: 0 };
    expect(explain(a)).toBe("I drew stroke 1 from the wrong end.");
    expect(explain({ ...a, mark: "order", order: [1, 0], backwards: null, glyphs: [glyph, glyph] })).toBe("In い, I swapped stroke 1 and stroke 2.");
  });
});
