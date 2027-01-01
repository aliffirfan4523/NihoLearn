import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  chaptersOf,
  clock,
  isWord,
  lineAudioText,
  newWords,
  readingOf,
  romajiOf,
  rubyFor,
  storyWords,
  textOf,
  tokensText,
  usageKey,
} from "./model";
import { STAGES } from "@/lib/path/stages";
import { HIRAGANA_SHOPS } from "@/lib/street/shops";
import { SONG_COVERS, STORY_COVERS } from "./covers";
import { getStory, practiceStories, stories, storiesWithSong } from "./stories";

const KANJI = /[\u4e00-\u9fff]/;
const KANA_ONLY = /^[\u3041-\u309f\u30a1-\u30ff]+$/;

const line = (storyId: string, i: number) => getStory(storyId)!.lines[i];
const word = (storyId: string, text: string) =>
  storyWords(getStory(storyId)!).find((w) => textOf(w) === text)!;

describe("the stories", () => {
  it("keeps the ids learners' past sessions refer to", () => {
    const ids = stories.map((s) => s.id);
    expect(ids).toEqual(
      expect.arrayContaining(["story_tama_me", "story_my_house", "story_morning_routine", "story_ramen_shop"])
    );
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("puts the easiest stories first", () => {
    const levels = stories.map((s) => s.level);
    expect(levels).toEqual([...levels].sort((a, b) => b.localeCompare(a)));
  });

  it("gives every story a picture, and a level that has a shelf", () => {
    for (const { id, level, song } of stories) {
      const drawn = song ? song.file in SONG_COVERS : HIRAGANA_SHOPS.some((shop) => shop.storyId === id) || id in STORY_COVERS;
      expect(drawn, id).toBe(true);
      expect(["N5", "N4", "N3", "N2", "N1"], id).toContain(level);
    }
  });

  it("points every shop, and every stage from 9 on, at a story that exists", () => {
    for (const shop of HIRAGANA_SHOPS) expect(getStory(shop.storyId ?? ""), shop.sign).toBeDefined();
    for (const stage of STAGES.slice(8)) expect(getStory(stage.story ?? ""), stage.title).toBeDefined();
  });

  it("quotes only words that are in the story", () => {
    for (const story of stories) {
      const text = [story.title, ...story.lines.map((l) => l.tokens)].map(tokensText).join("|").replace(/\s/g, "");
      for (const q of story.questions) {
        for (const quote of q.explanation.match(/[\u3040-\u30ff\u4e00-\u9fff、 ]*[\u3040-\u30ff\u4e00-\u9fff]/g) ?? []) {
          expect(text, `${story.id}: ${quote}`).toContain(quote.replace(/\s/g, ""));
        }
      }
    }
  });

  it("says what each kanji means", () => {
    for (const w of stories.flatMap(storyWords)) {
      for (const p of w.parts) if (typeof p !== "string") expect(p.meaning, textOf(w)).toBeTruthy();
    }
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

describe("stories with a song", () => {
  it("has the song and both of its covers", () => {
    expect(storiesWithSong).toHaveLength(7);
    for (const { id, song } of storiesWithSong)
      for (const file of [`${song!.file}.mp3`, `covers/${song!.file}.webp`, `covers/${song!.file}-plain.webp`]) expect(existsSync(`public/music/${file}`), `${id}: ${file}`).toBe(true);
  });

  it("puts every line in a part, and the parts in the order of the song", () => {
    for (const story of storiesWithSong) {
      const chapters = chaptersOf(story);
      expect(chapters.flatMap(({ lines }) => lines), story.id).toEqual(story.lines);
      expect(chapters[0].at, story.id).toBe(0);
      expect(chapters.at(-1)!.until, story.id).toBe(story.song!.seconds);
      for (const { title, at, until } of chapters) {
        expect(title, story.id).toBeTruthy();
        expect(until, `${story.id}: ${title}`).toBeGreaterThan(at);
      }
    }
  });

  it("leaves the other stories in one piece", () => {
    const [whole, ...more] = chaptersOf(getStory("story_tama_me")!);
    expect(more).toEqual([]);
    expect(whole).toMatchObject({ first: 0, title: undefined });
    expect(whole.lines).toHaveLength(5);
  });

  it("keeps lines from stories with a warning out of practice, where they would come without one", () => {
    expect(practiceStories.map((story) => story.id)).not.toContain("story_yukis_lullaby");
    expect(practiceStories.filter((story) => story.note)).toEqual([]);
    expect(practiceStories.length).toBeGreaterThan(45);
  });

  it("writes seconds as minutes", () => {
    expect([0, 9, 75, 474].map(clock)).toEqual(["0:00", "0:09", "1:15", "7:54"]);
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

  it("writes では the way it sounds", () => {
    expect(romajiOf(word("story_rubbish_day", "では"))).toBe("dewa");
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
