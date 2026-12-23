import { describe, expect, it } from "vitest";
import { cleanSave, dropQuest, finishChapter, followQuest, QUEST_PAY, CHAPTER_MISSED_PAY, CHAPTER_PAY, START } from "@/lib/street/save";
import { TOWNSFOLK } from "@/lib/street/townsfolk";
import { QUESTS, questLinesOf, tilesOf, whereIs } from "./quests";

const kana = /^[ぁ-ゖァ-ヺー 、。！？…「」]+$/;

describe("quests", () => {
  it("has eight stories", () => expect(new Set(QUESTS.map(({ id }) => id)).size).toBe(8));

  it.each(QUESTS)("$id is complete", (quest) => {
    expect(quest.chapters.length).toBeGreaterThanOrEqual(5);
    expect(quest.start.japanese).toMatch(kana);
    for (const [i, { who, lines, spell, next }] of quest.chapters.entries()) {
      expect(TOWNSFOLK[who], who).toBeDefined();
      expect(() => whereIs(who)).not.toThrow();
      expect(lines.length).toBeGreaterThanOrEqual(2);
      const said = [next, ...(spell ? [spell.ask] : []), ...lines.flatMap((line) => [line.text, ...("answers" in line ? line.answers.flatMap(({ reply, then }) => [reply, then]) : [line.right, ...line.wrong])])];
      for (const { japanese, romaji, english } of said) {
        expect(japanese).toMatch(kana);
        expect(romaji, japanese).not.toMatch(/[ぁ-ヿ]/);
        expect(english, japanese).not.toBe("");
      }
      for (const line of lines) if (!("answers" in line)) expect(new Set([line.right, ...line.wrong].map((s) => s.japanese)).size).toBe(3);
      // A word to spell was heard or could be picked a moment before.
      if (spell) expect(JSON.stringify(quest.chapters.slice(0, i + 1))).toContain(spell.answer);
      if (spell) expect(tilesOf(spell.answer)).toHaveLength([...spell.answer].length + 3);
    }
    // Two chapters in a row are never with the same person, so there is always somewhere to go.
    quest.chapters.slice(1).forEach(({ who }, i) => expect(who).not.toBe(quest.chapters[i].who));
  });

  it("pays each chapter once, and nothing when played again", () => {
    const quest = QUESTS[0];
    const n = quest.chapters.length;
    let save = followQuest(START, quest.id, n);
    for (let i = 0; i < n; i++) {
      const [next, gain] = finishChapter(save, quest.id, i, n, quest.chapters[i].who, i > 0);
      expect(gain.yen).toBe((i > 0 ? CHAPTER_PAY : CHAPTER_MISSED_PAY) + (i === n - 1 ? QUEST_PAY : 0));
      save = next;
    }
    expect(save.story).toMatchObject({ now: null, done: [quest.id] });
    expect(finishChapter(save, quest.id, n - 1, n, "mei", true)[1].yen).toBe(0);
    save = followQuest(save, quest.id, n);
    expect(save.story.at[quest.id]).toBe(0);
    expect(finishChapter(save, quest.id, 0, n, "mei", true)[1].yen).toBe(0);
    expect(dropQuest(save).story.now).toBeNull();
  });

  it("keeps only a sensible story in a save", () => {
    expect(cleanSave({ rev: 1 })!.story).toEqual({ now: null, at: {}, done: [] });
    expect(cleanSave({ rev: 1, story: { now: "<x>", at: { wallet: 999, "A B": 1 }, done: ["wallet", "wallet", 4] } })!.story).toEqual({ now: null, at: { wallet: 50 }, done: ["wallet"] });
  });

  it("gives the recorder every line", () => {
    expect(questLinesOf("stationWorker")).toContain(QUESTS[0].start.japanese);
    expect(questLinesOf("mei")).toContain(QUESTS[0].chapters[0].next.japanese);
  });
});
