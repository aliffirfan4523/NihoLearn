import { describe, expect, it } from "vitest";
import { kanaPaths } from "@/lib/strokes";
import { referenceStrokes } from "@/lib/strokes/judge";
import { checkStroke, puzzles } from "./missing";
import { deal, isFinished, turn, type Pair, type PairGame } from "./pairs";
import { STAGES } from "@/lib/path/stages";
import { talks } from "@/lib/path/talks";
import { messages } from "./messages";
import { dealMessages } from "./quick-reply";
import { MONEY, prices, sayPrice } from "./till";
import { findWord, follows, helpWords, lastLetter, loses, rareWords, tamasWord, toChainWords, type ChainWord } from "./shiritori";

describe("missing stroke", () => {
  const letters = Object.keys(kanaPaths).filter((c) => kanaPaths[c].length > 1);

  it("accepts every stroke of every letter, and nothing drawn backwards along a straight line", () => {
    for (const character of letters) {
      referenceStrokes(character).forEach((stroke, gone) => {
        expect(checkStroke({ character, romaji: "", gone }, stroke), `${character} ${gone + 1}`).toBeNull();
      });
    }
    const [first] = referenceStrokes("は");
    expect(checkStroke({ character: "は", romaji: "ha", gone: 0 }, [...first].reverse())).toMatchObject({ title: "Right line, wrong way" });
  });

  it("does not accept a stroke that is still there", () => {
    const strokes = referenceStrokes("は");
    expect(checkStroke({ character: "は", romaji: "ha", gone: 1 }, strokes[0])).not.toBeNull();
    expect(checkStroke({ character: "は", romaji: "ha", gone: 1 }, [[5, 5]])).toBe("slip");
  });

  it("leaves out letters with one stroke", () => {
    expect(puzzles([{ character: "く", romaji: "ku" }, { character: "あ", romaji: "a" }]).map((p) => p.character)).toEqual(["あ"]);
  });
});

describe("pairs", () => {
  const pool: Pair[] = ["ji", "ji", "a", "i", "u", "e", "o", "ka"].map((latin, i) => ({ id: String(i), japanese: `j${i}`, latin }));
  const placesOf = (game: PairGame, id: string) => game.cards.flatMap((c, i) => (c.pair.id === id ? [i] : []));

  it("deals six pairs with no two answers alike", () => {
    for (let i = 0; i < 30; i++) {
      const { cards } = deal(pool);
      expect(cards).toHaveLength(12);
      expect(new Set(cards.filter((c) => c.side === "latin").map((c) => c.pair.latin)).size).toBe(6);
    }
  });

  it("keeps a match, and counts a turn for every two cards", () => {
    let game = deal(pool);
    const ids = [...new Set(game.cards.map((c) => c.pair.id))];
    const [a, b] = [placesOf(game, ids[0]), placesOf(game, ids[1])];
    game = turn(turn(game, a[0]), a[0]);
    expect(game).toMatchObject({ open: [a[0]], turns: 0 });
    game = turn(game, b[0]);
    expect(game).toMatchObject({ found: [], turns: 1 });
    game = turn(game, a[1]);
    expect(game.open).toEqual([a[1]]);
    game = turn(game, a[0]);
    expect(game).toMatchObject({ found: [ids[0]], open: [], turns: 2 });
    for (const id of ids.slice(1)) for (const place of placesOf(game, id)) game = turn(game, place);
    expect(isFinished(game)).toBe(true);
    expect(game.turns).toBe(7);
  });
});

describe("shop till", () => {
  it("says prices the way people do", () => {
    const said: Record<number, string> = {
      10: "じゅうえん", 90: "きゅうじゅうえん", 100: "ひゃくえん", 110: "ひゃくじゅうえん", 300: "さんびゃくえん", 480: "よんひゃくはちじゅうえん",
      600: "ろっぴゃくえん", 870: "はっぴゃくななじゅうえん", 1000: "せんえん", 3300: "さんぜんさんびゃくえん", 8000: "はっせんえん",
      10000: "いちまんえん", 19990: "いちまんきゅうせんきゅうひゃくきゅうじゅうえん",
    };
    for (const [yen, reading] of Object.entries(said)) expect(sayPrice(Number(yen))).toBe(reading);
  });

  it("asks eight different prices that can be paid exactly", () => {
    for (const [shop, most] of [["small", 1_000], ["big", 20_000]] as const) {
      const round = prices(shop);
      expect(new Set(round).size).toBe(8);
      for (const price of round) {
        expect(price % 10).toBe(0);
        expect(price).toBeLessThan(most);
        expect(price).toBeGreaterThanOrEqual(50);
        // Within what fits on the tray.
        let left = price;
        const pieces = MONEY.map((m) => { const count = Math.floor(left / m); left %= m; return count; });
        expect(pieces.reduce((a, b) => a + b)).toBeLessThanOrEqual(20);
      }
    }
  });
});

describe("quick reply", () => {
  it("has five messages for each casual stage, each with three different replies", () => {
    for (const stage of STAGES.filter((s) => s.game === "quick-reply")) {
      expect(messages.filter((m) => m.stage === stage.number), stage.title).toHaveLength(5);
    }
    expect(messages).toHaveLength(40);
    expect(new Set(messages.map((m) => m.text.japanese)).size).toBe(40);
    for (const m of messages) expect(new Set([m.natural.japanese, m.stiff.japanese, m.wrong.japanese]).size, m.text.japanese).toBe(3);
  });

  it("writes every reading in kana, with no kanji left in", () => {
    const said = [...messages.flatMap((m) => [m.text, m.natural, m.stiff, m.wrong]), ...talks.flatMap((t) => t.lines)];
    for (const { japanese, reading } of said) expect(reading, japanese).not.toMatch(/[一-龯]/);
  });

  it("keeps a stage's round to that stage, and mixes eight otherwise", () => {
    expect(dealMessages(19).map((t) => t.message.stage)).toEqual([19, 19, 19, 19, 19]);
    expect(dealMessages()).toHaveLength(8);
  });
});

describe("shiritori", () => {
  const word = (reading: string, meaning = "thing", written = reading): ChainWord => ({ word: written, reading, meaning });

  it("knows the letter a word ends on", () => {
    expect(["ねこ", "でんしゃ", "こーひー", "ぎたー", "ほん"].map(lastLetter)).toEqual(["こ", "や", "ひ", "た", "ん"]);
    expect(loses("ほん")).toBe(true);
    expect(follows("かさ", "が")).toBe(true);
    expect(follows("がっこう", "か")).toBe(false);
  });

  it("reads the word list: several readings, notes and endings", () => {
    const list = toChainWords([
      { word: "いい; よい", reading: "いい; よい", meaning: "good" },
      { word: "結婚", reading: "けっこん (する)", meaning: "marriage" },
      { word: "～円", reading: "～えん", meaning: "yen" },
      { word: "コーヒー", reading: "コーヒー", meaning: "coffee" },
      { word: "目", reading: "め", meaning: "eye" },
    ]);
    expect(list.map((w) => w.reading)).toEqual(["いい", "よい", "けっこん", "こーひー"]);
  });

  it("finds a word typed in kana, Latin letters or kanji", () => {
    const words = [word("ねこ", "cat", "猫"), word("がっこう", "school", "学校"), word("こーひー", "coffee", "コーヒー")];
    expect(["ねこ", "ネコ", "neko", "猫", "gakkou", "コーヒー"].map((t) => findWord(t, words)?.meaning)).toEqual(["cat", "cat", "cat", "cat", "school", "coffee"]);
    expect(findWord("inu", words)).toBeUndefined();
  });

  it("has Tama follow the rules and leave an answer", () => {
    const all = [word("ねこ"), word("こえ"), word("こめ"), word("めがね"), word("えき"), word("きる", "to cut"), word("きた"), word("こぶん")];
    for (let i = 0; i < 40; i++) {
      const reply = tamasWord("こ", [], all, new Set(["こえ"]))!;
      expect(reply.reading).toBe("こめ");
    }
    expect(tamasWord("き", [], [word("きる", "to cut")], new Set())).toBeUndefined();
    const rare = rareWords([word("きる", "to cut"), word("ねこ")], [word("るす"), word("るびん")]);
    expect(rare.map((w) => w.reading)).toEqual(["るす"]);
    expect(tamasWord("る", [], [word("すし")], new Set(), Math.random, rare)?.reading).toBe("るす");
    expect(helpWords("こ", [], all, new Set(["こめ"])).map((w) => w.reading)).not.toContain("こぶん");
  });
});
