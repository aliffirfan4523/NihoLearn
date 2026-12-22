import { describe, expect, it } from "vitest";
import { buildStreet, listLetters, shopStatus, type Ink, type WrittenRow } from "@/lib/street/progress";
import { shopLayers, UNBUILT_FILL } from "@/lib/street/pixels";
import { HIRAGANA_SHOPS } from "@/lib/street/shops";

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

describe("HIRAGANA_SHOPS", () => {
  it("covers the 46 basic hiragana once each", () => {
    const letters = HIRAGANA_SHOPS.flatMap((s) => s.letters);
    expect(letters).toHaveLength(46);
    expect(new Set(letters).size).toBe(46);
  });

  it("puts only letters already taught on each sign", () => {
    const taught = new Set<string>();
    for (const shop of HIRAGANA_SHOPS) {
      shop.letters.forEach((l) => taught.add(l));
      expect([...shop.sign].filter((l) => !taught.has(l))).toEqual([]);
    }
  });
});

describe("shopLayers", () => {
  it("colours every square of a finished shop and none of an empty one", () => {
    for (const { id } of HIRAGANA_SHOPS) {
      expect(shopLayers(id, 1).some((l) => l.fill === UNBUILT_FILL)).toBe(false);
      expect(shopLayers(id, 0).every((l) => l.fill.startsWith("var("))).toBe(true);
    }
  });
});

it("lists letters the way people say them", () => {
  expect(listLetters(["ぬ"])).toBe("ぬ");
  expect(listLetters(["ぬ", "ね", "の"])).toBe("ぬ, ね and の");
});
