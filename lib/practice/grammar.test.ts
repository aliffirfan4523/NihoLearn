import { describe, expect, it } from "vitest";
import { everydayParticles } from "@/lib/everyday/particles";
import { everydayPoints } from "@/lib/everyday/points";
import { orderSentences } from "@/lib/everyday/sentences";
import { verbs } from "@/lib/everyday/verbs";
import { conjugate, FORM_SETS, verbRound, verbStep, type FormKey, type FormSet } from "./conjugate";
import { everydayRound, gapStep, isRightOrder, orderStep, particleQuestion } from "./grammar";

const KANJI = /[一-龠々]/;

describe("everyday points", () => {
  it("have their own ids", () => {
    expect(new Set(everydayPoints.map((p) => p.id)).size).toBe(everydayPoints.length);
  });

  it.each(everydayPoints.map((p) => [p.id, p] as const))("%s has readings and fair questions", (_, point) => {
    expect(point.examples.length).toBeGreaterThan(0);
    for (const example of point.examples) expect(example.reading).not.toMatch(KANJI);
    for (const q of point.questions) {
      expect(q.text.split("＿")).toHaveLength(2);
      expect(new Set([q.answer, ...q.wrong]).size).toBe(4);
    }
  });

  it("asks about every point before it repeats one", () => {
    const steps = everydayRound(everydayPoints, everydayPoints.length);
    const pointOf = steps.map((step) => everydayPoints.findIndex((p) => p.questions.some((q) => q.clue === step.clue)));
    expect(new Set(pointOf).size).toBe(everydayPoints.length);
    expect(everydayRound(everydayPoints.slice(0, 6), 10)).toHaveLength(10);
  });
});

describe("gaps", () => {
  it("offer each particle once and fill the sentence afterwards", () => {
    for (const q of everydayParticles) {
      const step = gapStep(q);
      expect(new Set(step.options).size).toBe(4);
      expect(step.reveal).not.toContain("＿");
      expect(q.reading).not.toMatch(KANJI);
    }
  });

  it("read rows of the particle table", () => {
    const row = { japanese: "りんご [blank] 食べました。", reading: "りんご [blank] たべました。", translation: "I ate an apple.", correctParticle: "を", options: '["を","は","が","に"]', explanation: "Why." };
    expect(gapStep(particleQuestion(row)).reveal).toBe("りんごを食べました。 (りんごをたべました。) Why.");
  });
});

describe("sentence order", () => {
  const coffee = [["私は"], ["毎朝"], ["コーヒーを"], ["飲みます"]];

  it("accepts every order that is right in Japanese", () => {
    expect(isRightOrder(["私は", "毎朝", "コーヒーを", "飲みます"], coffee)).toBe(true);
    expect(isRightOrder(["毎朝", "私は", "コーヒーを", "飲みます"], coffee)).toBe(true);
    expect(isRightOrder(["私は", "飲みます", "コーヒーを", "毎朝"], coffee)).toBe(false);
    expect(isRightOrder(["私は", "毎朝", "コーヒーを"], coffee)).toBe(false);
  });

  it("keeps the words of a group together", () => {
    const book = [["机の上に"], ["新しい", "本が"], ["あります"]];
    expect(isRightOrder(["新しい", "本が", "机の上に", "あります"], book)).toBe(true);
    expect(isRightOrder(["新しい", "机の上に", "本が", "あります"], book)).toBe(false);
  });

  it("never starts solved, and always has an answer", () => {
    for (const sentence of orderSentences) {
      expect(new Set(sentence.groups.flat()).size).toBe(sentence.groups.flat().length);
      expect(isRightOrder(sentence.groups.flat(), sentence.groups)).toBe(true);
      expect(isRightOrder(orderStep(sentence).tiles, sentence.groups)).toBe(false);
      expect(sentence.reading).not.toMatch(KANJI);
    }
  });
});

describe("verb forms", () => {
  const forms = (word: string, type: "1" | "5" | "suru" | "kuru", ...keys: FormKey[]) => keys.map((key) => conjugate(word, type, key));

  it("follow the rules for each kind of verb", () => {
    const all: FormKey[] = Object.values(FORM_SETS).flatMap((set) => set.forms);
    expect(forms("食べる", "1", ...all)).toEqual([
      "食べてる", "食べちゃった", "食べなきゃ", "食べとく", "食べます", "食べない", "食べた", "食べなかった", "食べて",
      "食べたい", "食べられる", "食べよう", "食べたら", "食べられる", "食べさせる",
    ]);
    expect(forms("飲む", "5", ...all)).toEqual([
      "飲んでる", "飲んじゃった", "飲まなきゃ", "飲んどく", "飲みます", "飲まない", "飲んだ", "飲まなかった", "飲んで",
      "飲みたい", "飲める", "飲もう", "飲んだら", "飲まれる", "飲ませる",
    ]);
    expect(forms("勉強する", "suru", "polite", "negative", "past", "can", "lets", "passive", "done")).toEqual([
      "勉強します", "勉強しない", "勉強した", "勉強できる", "勉強しよう", "勉強される", "勉強しちゃった",
    ]);
    expect(forms("くる", "kuru", "polite", "negative", "past", "can", "must", "ahead")).toEqual(["きます", "こない", "きた", "こられる", "こなきゃ", "きとく"]);
  });

  it("know the て form of every ending, and 行く", () => {
    const te = Object.entries({ 買う: "買って", 待つ: "待って", 帰る: "帰って", 遊ぶ: "遊んで", 書く: "書いて", 急ぐ: "急いで", 話す: "話して", 行く: "行って" });
    for (const [word, form] of te) expect(conjugate(word, "5", "te")).toBe(form);
  });

  it("offer four different choices for every verb and form", () => {
    for (const set of Object.keys(FORM_SETS) as FormSet[]) {
      for (const verb of verbs) {
        for (const form of FORM_SETS[set].forms) {
          const { options, answer, reveal } = verbStep(verb, form);
          expect(new Set(options).size).toBe(4);
          expect(options).toContain(answer);
          expect(reveal).not.toContain("undefined");
        }
      }
      expect(verbRound(verbs, set, 10)).toHaveLength(10);
    }
  });

  it("does not call 食べれる wrong", () => {
    for (let i = 0; i < 20; i++) expect(verbStep(verbs[0], "can").options).not.toContain("食べれる");
  });
});
