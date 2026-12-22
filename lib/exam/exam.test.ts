import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { grammarByLevel } from "@/lib/data/grammar";
import { countOf } from "@/lib/exam/about";
import { EXAMS } from "@/lib/exam/exams";
import { drawTest, resultOf, sectionQuestions } from "@/lib/exam/paper";

const exams = Object.values(EXAMS);
const lessons = new Map(Object.values(grammarByLevel).flat().map((p) => [p.id, p]));

describe.each(exams)("$name questions", (exam) => {
  it("have one clear answer and different choices", () => {
    for (const q of exam.questions) {
      expect(q.options.length, q.id).toBe(q.heardOptions && q.type !== "gist" ? 3 : 4);
      expect(new Set(q.options).size, q.id).toBe(q.options.length);
      expect(q.options.every((o) => o.trim()), q.id).toBe(true);
      expect(q.options[q.answer], q.id).toBeTruthy();
      expect(q.why.length, q.id).toBeGreaterThan(10);
      expect(q.ask, q.id).toBeTruthy();
    }
    expect(new Set(exam.questions.map((q) => q.id)).size).toBe(exam.questions.length);
  });

  it("do not put the right answer in one place", () => {
    for (const { part } of exam.parts) {
      const places = exam.questions.filter((q) => q.part === part).map((q) => q.answer);
      expect(new Set(places).size, part).toBeGreaterThan(2);
    }
  });

  it("mark one word or one gap", () => {
    for (const q of exam.questions) {
      if (["reading-word", "writing", "same"].includes(q.type)) expect(q.text, q.id).toMatch(/^[^【】]*【[^【】]+】[^【】]*$/);
      if (q.type === "form" || q.type === "formation") expect(q.text!.match(/＿＿/g), q.id).toHaveLength(1);
      if (q.type === "cloze") expect(q.passage, q.id).toContain(`（${q.ask.match(/\d/)![0]}）`);
      if (q.type === "order") expect(q.text, q.id).toMatch(/＿＿ ＿＿ ★ ＿＿/);
    }
  });

  it("use grammar that has a lesson", () => {
    for (const q of exam.questions.filter((q) => q.point)) expect(lessons.has(q.point!), `${q.id} ${q.point}`).toBe(true);
    if (exam.slug !== "jft") for (const q of exam.questions.filter((q) => q.part === "grammar" && q.type !== "cloze")) expect(q.point, q.id).toBeTruthy();
  });

  it("have a recording for each listening question", () => {
    for (const q of exam.questions.filter((q) => q.part === "listening")) expect(existsSync(`public/exam/${q.id}.mp3`), q.id).toBe(true);
  });

  it("are enough for a test, each asked once", () => {
    const paper = drawTest(exam);
    const ids = exam.sections.flatMap((s, i) => sectionQuestions(exam, paper, i).map((q) => q.id));
    expect(ids).toHaveLength(countOf(exam));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("are each written once", () => {
    const texts = exam.questions.filter((q) => !q.passage).map((q) => `${q.type} ${q.ask} ${q.text ?? JSON.stringify(q.script)} ${q.type === "usage" ? q.options[0] : ""}`);
    expect(texts.filter((text, i) => texts.indexOf(text) !== i)).toEqual([]);
  });

  it("of every kind in the test can also be practised", () => {
    for (const type of exam.sections.flatMap((s) => Object.keys(s.counts))) expect(exam.questions.some((q) => q.type === type && !q.testOnly), type).toBe(true);
  });
});

describe("drawing a test", () => {
  it("takes the questions a learner has had least often", () => {
    const { n5 } = EXAMS;
    const practised = Object.fromEntries(n5.questions.filter((q) => !q.testOnly).map((q) => [q.id, 1]));
    const first = drawTest(n5, practised).flat();
    const kept = n5.questions.filter((q) => q.testOnly);
    // Nearly all of it is new. Only kinds with too few kept questions are filled up.
    expect(first.filter((id) => !practised[id]).length).toBeGreaterThanOrEqual(kept.length - 3);
    const second = drawTest(n5, Object.fromEntries(first.map((id) => [id, 1]))).flat();
    expect(second.filter((id) => first.includes(id)).length).toBeLessThan(first.length / 2);
  });

  it("keeps the questions about a text together", () => {
    const { n2 } = EXAMS;
    for (let i = 0; i < 20; i++) {
      const ids = new Set(drawTest(n2).flat());
      const texts = [...new Set(n2.questions.filter((q) => q.type === "passage").map((q) => q.passage))].map((text) => n2.questions.filter((q) => q.passage === text));
      expect(texts.filter((qs) => qs.some((q) => ids.has(q.id)) && !qs.every((q) => ids.has(q.id))).length).toBeLessThan(2);
    }
  });
});

describe("a finished test", () => {
  const exam = EXAMS.n5;
  // A fixed draw, so that every kind of question is in it.
  const paper = drawTest(exam, {}, () => 0.5);
  const all = exam.sections.flatMap((_, i) => sectionQuestions(exam, paper, i));

  it("counts an unanswered question as not right", () => {
    expect(resultOf(exam, paper, {})).toMatchObject({ right: 0, total: 67 });
  });

  it("names the weakest kind of question", () => {
    const answers = Object.fromEntries(all.map((q) => [q.id, q.type === "order" ? (q.answer + 1) % 4 : q.answer]));
    const result = resultOf(exam, paper, answers);
    expect(result.weakest?.type).toBe("order");
    expect(result.sections.map((s) => s.right === s.total)).toEqual([true, false, true]);
  });

  it("names no weakest kind when all is right", () => {
    expect(resultOf(exam, paper, Object.fromEntries(all.map((q) => [q.id, q.answer]))).weakest).toBeUndefined();
  });
});

describe("grammar lessons", () => {
  it("have their own id and readings without kanji", () => {
    const all = Object.values(grammarByLevel).flat();
    expect(lessons.size).toBe(all.length);
    for (const point of all) {
      expect(point.examples.length, point.id).toBeGreaterThan(1);
      for (const e of point.examples) {
        expect(e.english, point.id).toBeTruthy();
        expect(e.reading, point.id).not.toMatch(/\p{Script=Han}/u);
      }
    }
  });
});
