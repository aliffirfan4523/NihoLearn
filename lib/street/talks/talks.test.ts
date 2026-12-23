import { describe, expect, it } from "vitest";
import { LIKES } from "@/lib/street/goods";
import { dealTalk, HOSTS, TURNS } from "@/lib/street/neighbours";
import type { LookId } from "@/lib/street/people-art";
import { TOWNSFOLK } from "@/lib/street/townsfolk";
import { HOUSE_TALKS } from "./houses";
import { readTalks, romajiOf, talksOf } from "./read";
import { STREET_TALKS } from "./street";
import { TOWN_TALKS } from "./town";

const everyone = [...Object.keys(TOWN_TALKS), ...Object.keys(STREET_TALKS), ...Object.keys(HOUSE_TALKS).map((id) => `host-${id}`)] as LookId[];

describe("talks", () => {
  it("are written for people who exist", () => {
    for (const who of everyone) expect(LIKES, who).toHaveProperty(who);
  });

  it.each(everyone)("of %s have a stranger's and a friend's, three turns each", (who) => {
    const talks = talksOf(who);
    expect(new Set(talks.map(({ id }) => id)).size).toBe(talks.length);
    expect(talks.some(({ from }) => from >= 2)).toBe(true);
    // Without a first talk of their own there has to be one for someone new.
    const own = who in TOWNSFOLK || (who.startsWith("host-") && HOSTS[who.slice(5) as keyof typeof HOSTS].game === "chat");
    if (!own) expect(talks.some(({ from }) => from === 0)).toBe(true);
    for (const { title, from, lines } of talks) {
      expect([0, 1, 2, 3]).toContain(from);
      // It has to fit on a button.
      expect(title.length, title).toBeLessThanOrEqual(34);
      expect(lines, title).toHaveLength(TURNS);
      for (const line of lines) {
        const replies = "answers" in line ? line.answers.map(({ reply }) => reply) : [line.right, ...line.wrong];
        expect(new Set(replies.map(({ japanese }) => japanese)).size, line.text.japanese).toBe("right" in line ? 3 : 2);
        for (const said of [line.text, ...replies, ...("answers" in line ? line.answers.map(({ then }) => then) : [])]) {
          expect(said.japanese).toMatch(/^[\u3040-\u30ff、。！？…「」 ]+$/);
          expect(said.romaji).toMatch(/^[a-z ,.!?'"-]+$/);
          expect(said.english).not.toBe("");
          expect(said.japanese.length, said.japanese).toBeLessThanOrEqual(30);
        }
      }
    }
  });

  it("spell the particles as they are said", () => {
    expect(romajiOf("わたし_は うみ_へ いって、ほん_を よむ。")).toBe("watashi wa umi e itte, hon o yomu");
    expect(romajiOf("はは_は へや_に いる_よ！コーヒー、のむ？")).toBe("haha wa heya ni iru yo! koohii, nomu?");
    expect(romajiOf("ほんや-さん_は「きんえん」_です。")).toBe("hon'ya-san wa \"kin'en\" desu");
  });

  it("can be answered freely where nothing is wrong", () => {
    const [talk] = readTalks("# 0 | Pets\nどっち？ = Which?\n* いぬ。 = A dog. > ワン！ = Woof!\n* ねこ。 = A cat. > ニャー！ = Meow!");
    const [turn] = dealTalk(talk.lines);
    expect(talk).toMatchObject({ id: "pets", title: "Pets", from: 0 });
    expect(turn.right).toBeNull();
    expect(turn.choices.map(({ english }) => english).sort()).toEqual(["A cat.", "A dog."]);
  });
});
