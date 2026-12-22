import { describe, expect, it } from "vitest";
import { buildStreet, listLetters, shopStatus, type Ink, type WrittenRow } from "@/lib/street/progress";
import { shopLayers, UNBUILT_FILL } from "@/lib/street/pixels";
import n5 from "@/lib/data/kanji-strokes/n5.json";
import { ALL_SHOPS, HIRAGANA_SHOPS, KANJI_SHOPS, KATAKANA_SHOPS, LONG_MARK, STREETS } from "@/lib/street/shops";
import { kanaPaths } from "@/lib/strokes";

const ink: Ink = [[[10, 10], [20, 20]]];
const row = (letters: string, written: string): WrittenRow => ({
  type: "hiragana",
  letters: [...letters].map((character) => ({
    character,
    written: written.includes(character),
    strokes: written.includes(character) ? ink : null,
  })),
});

describe("buildStreet", () => {
  it("opens a shop only when every letter of its row is written", () => {
    const street = buildStreet([row("あいうえお", "あいうえお"), row("かきくけこ", "かきくけ")]);
    expect(street.openCount).toBe(1);
    expect(street.next?.shop.sign).toBe("かき");
    expect(street.next?.missing).toEqual(["こ"]);
    expect(shopStatus(street.shops[1])).toBe("4 of 5 letters");
    expect(shopStatus(street.shops[2])).toBe("Learn さしすせそ");
  });

  it("signs an open shop in the learner's own handwriting", () => {
    const [house, persimmon] = buildStreet([row("あいうえお", "あいうえお"), row("かきくけこ", "かき")]).shops;
    expect(house.sign.map((l) => l.ink)).toEqual([ink, ink]);
    expect(persimmon.sign.map((l) => l.ink)).toEqual([null, null]);
  });

  it("has nothing left to do once all ten are open", () => {
    const street = buildStreet(HIRAGANA_SHOPS.map((s) => row(s.letters.join(""), s.letters.join(""))));
    expect(street.openCount).toBe(10);
    expect(street.next).toBeNull();
  });
});

describe("the shops", () => {
  it("cover the 46 basic hiragana and katakana once each", () => {
    for (const shops of [HIRAGANA_SHOPS, KATAKANA_SHOPS]) {
      const letters = shops.flatMap((s) => s.letters);
      expect(letters).toHaveLength(46);
      expect(new Set(letters).size).toBe(46);
      for (const letter of letters) expect(kanaPaths[letter], letter).toBeDefined();
    }
  });

  it("use N5 kanji once each, all with stroke data", () => {
    const letters = KANJI_SHOPS.flatMap((s) => s.letters);
    expect(new Set(letters).size).toBe(letters.length);
    for (const kanji of letters) expect((n5 as Record<string, string[]>)[kanji]?.length, kanji).toBeGreaterThan(0);
  });

  it("have only letters already taught on each sign", () => {
    for (const shops of Object.values(STREETS)) {
      const taught = new Set<string>([LONG_MARK]);
      for (const shop of shops) {
        shop.letters.forEach((l) => taught.add(l));
        expect([...shop.sign].filter((l) => !taught.has(l))).toEqual([]);
      }
    }
  });

  it("have a name of their own across all streets", () => {
    expect(new Set(ALL_SHOPS.map((s) => s.id)).size).toBe(ALL_SHOPS.length);
  });

  it("carry the model strokes of kanji to the sign", () => {
    const [stand] = buildStreet([{ type: "kanji", letters: [..."一二三"].map((character) => ({ character, written: true, strokes: null, model: ["M1 1"] })) }], KANJI_SHOPS).shops;
    expect(stand).toMatchObject({ open: true, sign: [{ character: "三", ink: null, model: ["M1 1"] }], models: { 一: ["M1 1"] } });
  });
});

describe("shopLayers", () => {
  it("colours every square of a finished shop and none of an empty one", () => {
    for (const { id } of ALL_SHOPS) {
      expect(shopLayers(id, 1).some((l) => l.fill === UNBUILT_FILL)).toBe(false);
      expect(shopLayers(id, 0).every((l) => l.fill.startsWith("var("))).toBe(true);
    }
  });
});

it("lists letters the way people say them", () => {
  expect(listLetters(["ぬ"])).toBe("ぬ");
  expect(listLetters(["ぬ", "ね", "の"])).toBe("ぬ, ね and の");
});
