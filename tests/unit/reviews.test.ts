import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { IncomingAnswer } from "@/lib/reviews/types";

// These write to a real database, so they only run against one on this machine.
try { process.loadEnvFile(); } catch {}
const url = process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL ?? "";
const local = url !== "" && ["localhost", "127.0.0.1"].includes(new URL(url).hostname);
if (local) process.env.DATABASE_URL = url;

const KL = -480; // UTC+8
const at = (day: number, hour = 12) => new Date(Date.UTC(2026, 11, day, hour - 8));

describe.skipIf(!local)("reviews in the database", () => {
  let server: typeof import("@/lib/reviews/server");
  let prisma: typeof import("@/lib/db").prisma;
  const ids: string[] = [];
  let userId = "";

  const user = () => ({ id: userId, knowsKana: false, japaneseLevel: "Complete Beginner", dailyVocabGoal: 5 });
  const write = (itemId: string, correct: boolean, when: Date, extra: Partial<IncomingAnswer> = {}): IncomingAnswer => ({
    clientId: crypto.randomUUID(), kind: "kana", itemId, mode: "write", correct, answeredAt: when.toISOString(), ...extra,
  });
  const record = (when: Date, ...answers: IncomingAnswer[]) => server.recordAnswers(userId, answers, { now: when, offset: KL });
  const item = (itemId: string) => prisma.reviewItem.findFirstOrThrow({ where: { userId, itemId } });

  beforeAll(async () => {
    server = await import("@/lib/reviews/server");
    ({ prisma } = await import("@/lib/db"));
    // Said once here, or each test fails on a missing row without saying why.
    if ((await prisma.vocabulary.count()) === 0 || (await prisma.kanji.count()) === 0) {
      throw new Error("These tests need the word and kanji lists in the database. See \"Words and kanji\" in docs/development.md.");
    }
  });
  beforeEach(async () => {
    userId = `test-${crypto.randomUUID()}`;
    ids.push(userId);
    await prisma.user.create({ data: { id: userId, email: `${userId}@example.test` } });
  });
  afterAll(async () => {
    await prisma?.user.deleteMany({ where: { id: { in: ids } } });
    await prisma?.$disconnect();
  });

  it("brings a letter back at the learner's own midnight", async () => {
    await record(at(22), write("hira_a", true, at(22)));
    const saved = await item("hira_a");
    expect(saved.dueAt.toISOString()).toBe("2026-12-22T16:00:00.000Z");
    expect(saved.learnedAt).toEqual(at(22));
  });

  it("counts an answer that arrives twice only once", async () => {
    const answer = write("hira_a", true, at(22));
    await record(at(22), answer);
    await record(at(22), answer);
    expect(await prisma.answer.count({ where: { userId } })).toBe(1);
  });

  it("does not lose answers that arrive together", async () => {
    const answers = ["hira_a", "hira_i", "hira_u"].map((id) => write(id, true, at(22)));
    await Promise.all(answers.map((a) => record(at(22), a)));
    expect(await prisma.reviewItem.count({ where: { userId } })).toBe(3);
  });

  it("moves on from the day an offline answer was given, not the day it arrived", async () => {
    await record(at(24), write("hira_a", true, at(22)));
    expect((await item("hira_a")).dueAt.toISOString()).toBe("2026-12-22T16:00:00.000Z");
  });

  it("ignores a time from the future", async () => {
    await record(at(22), write("hira_a", true, at(30)));
    expect((await item("hira_a")).lastReviewedAt).toEqual(at(22));
  });

  it("logs tracing without scheduling anything", async () => {
    await record(at(22), write("hira_a", true, at(22), { mode: "trace" }));
    expect(await prisma.answer.count({ where: { userId } })).toBe(1);
    expect(await prisma.reviewItem.count({ where: { userId } })).toBe(0);
  });

  it("schedules a kanji written from memory, and reviews it even with no way of study chosen", async () => {
    await record(at(22), write("犬", true, at(22), { kind: "kanji" }), write("犭犭", true, at(22), { kind: "kanji" }));
    expect((await item("犬")).dueAt.toISOString()).toBe("2026-12-22T16:00:00.000Z");
    expect(await prisma.reviewItem.count({ where: { userId } })).toBe(1);
    const { plan } = await server.loadLesson(user(), { now: at(23), offset: KL });
    expect(plan.reviews.map((r) => r.itemId)).toEqual(["犬"]);
    // Still nothing new in kanji for them.
    expect(plan.fresh.filter((r) => r.kind === "kanji")).toEqual([]);
  });

  it("takes kanji only when written, and only known kinds", () => {
    expect(server.isAnswer(write("犬", true, at(22), { kind: "kanji" }))).toBe(true);
    expect(server.isAnswer(write("犬", true, at(22), { kind: "kanji", mode: "read" }))).toBe(false);
    expect(server.isAnswer({ ...write("犬", true, at(22)), kind: "other" })).toBe(false);
  });

  it("refuses items that do not exist", async () => {
    const result = await record(at(22), write("hira_nope", true, at(22)));
    expect(result).toEqual({ saved: 0, unknown: ["hira_nope"] });
    expect(await prisma.answer.count({ where: { userId } })).toBe(0);
  });

  it("keeps the learner's handwriting only when it was right and well formed", async () => {
    const ink = [[[10, 10], [90, 90]]] as [number, number][][];
    await record(at(22), write("hira_a", true, at(22), { ink }), write("hira_i", false, at(22), { ink }),
      write("hira_u", true, at(22), { ink: [[["x", 1]]] as never }));
    const rows = await prisma.kanaWriting.findMany({ where: { userId } });
    expect(rows.map((r) => r.kanaId)).toEqual(["hira_a"]);
    expect(rows[0].strokes).toEqual(ink);
  });

  it("never lowers progress an existing learner already had", async () => {
    await prisma.kanaProgress.create({ data: { userId, kanaId: "hira_a", status: "mastered", masteredAt: at(1) } });
    await record(at(22), write("hira_a", false, at(22)));
    const row = await prisma.kanaProgress.findFirstOrThrow({ where: { userId } });
    expect(row.status).toBe("mastered");
  });

  it("asks an existing learner for their old letters before teaching them", async () => {
    await prisma.kanaProgress.create({ data: { userId, kanaId: "hira_a", status: "reviewing" } });
    const { plan } = await server.loadLesson(user(), { now: at(22), offset: KL });
    expect(plan.fresh.map((f) => [f.itemId, f.kind === "kana" && f.tryFirst === true])).toEqual([
      ["hira_a", true], ["hira_i", false], ["hira_u", false], ["hira_e", false], ["hira_o", false],
    ]);
  });

  it("plans tomorrow from what happened today, missed letters first", async () => {
    await record(at(22), write("hira_a", true, at(22)), write("hira_o", false, at(22, 13)));
    expect((await server.loadLesson(user(), { now: at(22, 14), offset: KL })).plan.reviews).toEqual([]);
    const { plan } = await server.loadLesson(user(), { now: at(23), offset: KL });
    expect(plan.reviews.map((r) => r.itemId)).toEqual(["hira_o", "hira_a"]);
    expect(plan.fresh.map((r) => r.itemId)).toEqual(["hira_i", "hira_u", "hira_e", "hira_ka", "hira_ki"]);
  });

  it("counts what is due by tomorrow", async () => {
    await record(at(22), write("hira_a", true, at(22)), write("hira_i", true, at(22), { alreadyKnew: true }));
    expect(await server.loadDueTomorrow(userId, { now: at(22), offset: KL })).toEqual(["hira_a"]);
  });

  it("opens a row only when every letter was written from memory, and keeps it open", async () => {
    const row = ["hira_a", "hira_i", "hira_u", "hira_e", "hira_o"];
    await record(at(22), ...row.slice(0, 4).map((id) => write(id, true, at(22))), write("hira_o", false, at(22)));
    let [first] = await server.getWrittenRows(userId);
    expect(first).toMatchObject({ type: "hiragana", row: "a", total: 5, written: 4, open: false });
    await record(at(22, 13), write("hira_o", true, at(22, 13)));
    await record(at(23), write("hira_a", false, at(23)));
    [first] = await server.getWrittenRows(userId);
    expect(first).toMatchObject({ written: 5, open: true });
    expect(await server.getWrittenRows(userId)).toHaveLength(20);
  });

  it("adds a word once, due at once, and reports what is known", async () => {
    const cat = await prisma.vocabulary.findFirstOrThrow({ where: { word: "猫", level: "N5" } });
    expect(await server.addToReviews(userId, { kind: "word", itemId: cat.id })).toEqual({ added: true });
    expect(await server.addToReviews(userId, { kind: "word", itemId: cat.id })).toEqual({ added: false });
    expect(await server.addToReviews(userId, { kind: "word", itemId: "nope" })).toBeNull();

    let known = await server.getKnown(userId, { words: [cat.id, "other"], kanji: ["猫", "犬"] });
    expect(known).toEqual({ inReviews: new Set([cat.id]), learned: new Set(), knownKanji: new Set() });

    const { plan } = await server.loadLesson(user(), { now: new Date(), offset: KL });
    expect(plan.reviews).toMatchObject([{ kind: "word", text: "猫", reading: "ねこ", meaning: "cat" }]);

    await prisma.reviewItem.updateMany({ where: { userId }, data: { stage: 4 } });
    await prisma.kanjiProgress.create({ data: { userId, kanjiId: "犬", level: "N5", status: "mastered" } });
    known = await server.getKnown(userId, { words: [cat.id], kanji: ["猫", "犬"] });
    expect(known.learned).toEqual(new Set([cat.id]));
    expect(known.knownKanji).toEqual(new Set(["犬"]));
  });

  it("practises one row: teaches what is new, asks what is unwritten, then the whole row", async () => {
    const ids = (list: { itemId: string }[]) => list.map((l) => l.itemId);
    await record(at(22), write("hira_ya", true, at(22)), write("hira_yu", false, at(22)));
    let plan = await server.loadRow(userId, "ya", "hiragana", { now: at(22), offset: KL });
    expect([ids(plan!.reviews), ids(plan!.fresh)]).toEqual([["hira_yu"], ["hira_yo"]]);
    await record(at(22, 13), write("hira_yu", true, at(22, 13)), write("hira_yo", true, at(22, 13)));
    plan = await server.loadRow(userId, "ya", "hiragana", { now: at(22), offset: KL });
    expect([ids(plan!.reviews), ids(plan!.fresh)]).toEqual([["hira_ya", "hira_yu", "hira_yo"], []]);
    expect(await server.loadRow(userId, "nope", "hiragana", { now: at(22), offset: KL })).toBeNull();
  });

  it("gives words, not letters, to someone who knows all kana", async () => {
    const { plan } = await server.loadLesson({ ...user(), knowsKana: true }, { now: at(22), offset: KL });
    expect(plan.fresh).toHaveLength(5);
    expect(plan.fresh.every((f) => f.kind === "word")).toBe(true);
  });

  it("gives as many new words a day as the learner chose", async () => {
    const { plan } = await server.loadLesson({ ...user(), knowsKana: true, dailyVocabGoal: 15 }, { now: at(22), offset: KL });
    expect(new Set(plan.fresh.map((f) => f.itemId)).size).toBe(15);
  });

  it("fills Today from real answers only", async () => {
    let today = await server.getToday(user(), { now: at(22), offset: KL });
    expect(today.week.some((d) => d.studied)).toBe(false);
    expect(today.slipping).toBeNull();
    expect(today.nextDue).toBeNull();

    await record(at(20), write("hira_a", true, at(20)), write("hira_nu", false, at(20), { mistake: "direction" }));
    await record(at(21), write("hira_nu", false, at(21), { mistake: "direction" }));
    await record(at(22), write("hira_nu", true, at(22)));
    today = await server.getToday(user(), { now: at(22, 20), offset: KL });
    expect(today.week.map((d) => d.studied)).toEqual([false, false, false, false, true, true, true]);
    expect(today.slipping).toMatchObject({ itemId: "hira_nu", misses: 2, tries: 3, mistake: "direction" });
  });

  it("keeps one learner's reviews away from another", async () => {
    await record(at(22), write("hira_a", true, at(22)));
    const other = `test-${crypto.randomUUID()}`;
    ids.push(other);
    await prisma.user.create({ data: { id: other, email: `${other}@example.test` } });
    const { plan } = await server.loadLesson({ ...user(), id: other }, { now: at(23), offset: KL });
    expect(plan.reviews).toEqual([]);
    expect((await server.getWrittenRows(other))[0].written).toBe(0);
  });
});
