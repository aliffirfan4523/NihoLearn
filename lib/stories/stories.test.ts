import { describe, expect, it } from "vitest";
import {
  isWord,
  lineAudioText,
  newWords,
  readingOf,
  romajiOf,
  rubyFor,
  storyWords,
  textOf,
  usageKey,
} from "./model";
import { getStory, stories } from "./stories";

const KANJI = /[\u4e00-\u9fff]/;
const KANA_ONLY = /^[\u3041-\u309f\u30a1-\u30ff]+$/;

const line = (storyId: string, i: number) => getStory(storyId)!.lines[i];
const word = (storyId: string, text: string) =>
  storyWords(getStory(storyId)!).find((w) => textOf(w) === text)!;

describe("the four stories", () => {
  it("keeps the ids learners' past sessions refer to", () => {
    expect(stories.map((s) => s.id)).toEqual([
      "story_tama_me",
      "story_my_house",
      "story_morning_routine",
      "story_ramen_shop",
    ]);
  });

  it("gives every word a kana reading and a meaning", () => {
    for (const story of stories) {
      for (const w of storyWords(story)) {
        expect(readingOf(w), textOf(w)).toMatch(KANA_ONLY);
        expect(w.meaning.trim(), textOf(w)).not.toBe("");
      }
    }
  });

  it("puts nothing but punctuation and spaces outside the tappable words", () => {
    for (const story of stories) {
      for (const tokens of [story.title, ...story.lines.map((l) => l.tokens)]) {
        for (const t of tokens) {
          if (!isWord(t)) expect(t).toMatch(/^[\s、。「」！？]+$/);
        }
      }
    }
  });

  it("splits readings so each kanji carries only its own kana", () => {
    for (const story of stories) {
      for (const w of storyWords(story)) {
        for (const part of w.parts) {
          if (typeof part === "string") expect(part).not.toMatch(KANJI);
          else expect(Array.from(part.kanji)).toHaveLength(1);
        }
      }
    }
  });

  it("translates every line", () => {
    for (const story of stories) {
      for (const l of story.lines) expect(l.english.trim()).not.toBe("");
    }
  });

  it("stays marked unchecked until someone fluent signs it off", () => {
    expect(stories.filter((s) => s.checkedBy !== null)).toEqual([]);
  });

  it("points every quiz answer at a real option", () => {
    for (const story of stories) {
      for (const q of story.questions) expect(q.options[q.correctIndex]).toBeDefined();
    }
  });
});

describe("reading a word", () => {
  it("joins the reading of mixed kanji and kana", () => {
    expect(readingOf(word("story_my_house", "ほん棚"))).toBe("ほんだな");
  });

  it("writes particles the way they sound", () => {
    expect(romajiOf(word("story_tama_me", "は"))).toBe("wa");
    expect(romajiOf(word("story_tama_me", "へ"))).toBe("e");
    expect(romajiOf(word("story_my_house", "を"))).toBe("o");
    expect(romajiOf(word("story_my_house", "には"))).toBe("niwa");
  });

  it("writes long vowels and ん before a vowel readably", () => {
    expect(romajiOf(word("story_ramen_shop", "ラーメン屋"))).toBe("raamen'ya");
    expect(romajiOf(word("story_ramen_shop", "店員"))).toBe("ten'in");
  });
});

describe("small kana", () => {
  const shichiji = word("story_tama_me", "七時");

  it("shows over every kanji the learner does not know", () => {
    expect(rubyFor(shichiji, new Set())).toEqual([
      { base: "七", ruby: "しち" },
      { base: "時", ruby: "じ" },
    ]);
  });

  it("disappears over a kanji the learner knows", () => {
    expect(rubyFor(shichiji, new Set(["七"]))).toEqual([
      { base: "七", ruby: null },
      { base: "時", ruby: "じ" },
    ]);
  });

  it("never sits over kana", () => {
    expect(rubyFor(word("story_my_house", "ほん棚"), new Set())).toEqual([
      { base: "ほん", ruby: null },
      { base: "棚", ruby: "だな" },
    ]);
  });
});

describe("playing a line", () => {
  it("reads the plain sentence with no spaces or bracketed kana", () => {
    expect(lineAudioText(line("story_tama_me", 0))).toBe("わたしはまいあさ七時におきます。");
  });
});

describe("new words", () => {
  const tama = getStory("story_tama_me")!;

  it("counts each word once and leaves out particles and names", () => {
    const texts = newWords(tama, new Set()).map(textOf);
    expect(texts.filter((t) => t === "わたし")).toHaveLength(1);
    expect(texts).not.toContain("は");
    expect(texts).not.toContain("タマ");
  });

  it("drops a word once the learner has it", () => {
    const neko = word("story_tama_me", "ねこ");
    const before = newWords(tama, new Set());
    const after = newWords(tama, new Set([usageKey(neko)]));
    expect(before).toContain(neko);
    expect(after).not.toContain(neko);
    expect(after).toHaveLength(before.length - 1);
  });

  it("recognises the same dictionary word in another story", () => {
    expect(usageKey(word("story_tama_me", "いきます"))).toBe(
      usageKey(word("story_morning_routine", "いきます"))
    );
  });
});
