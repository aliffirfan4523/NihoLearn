import { describe, expect, it } from "vitest";
import { EXAMS } from "@/lib/exam/exams";
import { drawTest } from "@/lib/exam/paper";
import { markSeen, newTest, readSeen, readTest, saveTest, startSection } from "@/lib/exam/saved-test";

function memory(): Storage {
  const items = new Map<string, string>();
  return { getItem: (k: string) => items.get(k) ?? null, setItem: (k: string, v: string) => void items.set(k, v), removeItem: (k: string) => void items.delete(k) } as Storage;
}

const exam = EXAMS.n5;
const test = startSection(exam, newTest(drawTest(exam), 0), 0);

describe("a saved test", () => {
  it("comes back as it was, for the same learner only", () => {
    const storage = memory();
    saveTest(storage, "a", exam, test);
    expect(readTest(storage, "a", exam)).toEqual(test);
    expect(readTest(storage, "b", exam)).toBeNull();
    expect(readTest(storage, "a", EXAMS.n4)).toBeNull();
  });

  it("gives each JLPT section its own clock, and JFT-Basic one", () => {
    expect(test.endsAt).toBe(20 * 60_000);
    expect(startSection(EXAMS.jft, newTest(drawTest(EXAMS.jft), 0), 0).endsAt).toBe(60 * 60_000);
  });

  it("is dropped when it is damaged or a question no longer exists", () => {
    const storage = memory();
    storage.setItem("exam-test:a:n5", "{oops");
    expect(readTest(storage, "a", exam)).toBeNull();
    saveTest(storage, "a", exam, { ...test, paper: [["gone"], ...test.paper.slice(1)] });
    expect(readTest(storage, "a", exam)).toBeNull();
    saveTest(storage, "a", exam, { ...test, section: 9 });
    expect(readTest(storage, "a", exam)).toBeNull();
  });
});

describe("questions already seen", () => {
  it("are counted for each learner and exam, and damage is ignored", () => {
    const storage = memory();
    markSeen(storage, "a", "n5", ["x", "y"]);
    markSeen(storage, "a", "n5", ["x"]);
    expect(readSeen(storage, "a", "n5")).toEqual({ x: 2, y: 1 });
    expect(readSeen(storage, "b", "n5")).toEqual({});
    expect(readSeen(storage, "a", "n4")).toEqual({});
    storage.setItem("exam-seen:a:n5", "{oops");
    expect(readSeen(storage, "a", "n5")).toEqual({});
  });
});

describe("words in vocabulary questions", () => {
  it("are given for many questions, so they can be added to the lessons", () => {
    for (const e of Object.values(EXAMS)) {
      const vocab = e.questions.filter((q) => q.part === "vocab");
      expect(vocab.filter((q) => q.word).length, e.slug).toBeGreaterThan(vocab.length / 3);
    }
  });
});
