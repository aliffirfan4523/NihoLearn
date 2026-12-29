import { afterAll, beforeAll, describe, expect, it } from "vitest";

// These write to a real database, so they only run against one on this machine.
try { process.loadEnvFile(); } catch {}
const url = process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL ?? "";
const local = url !== "" && ["localhost", "127.0.0.1"].includes(new URL(url).hostname);
if (local) process.env.DATABASE_URL = url;

const clock = { now: new Date(), offset: -480 };
const LATER = new Date(Date.now() + 90 * 86_400_000);

describe.skipIf(!local)("N4 to N1 in the daily lesson", () => {
  let server: typeof import("@/lib/reviews/server");
  let levels: typeof import("@/lib/level-lessons/server");
  let prisma: typeof import("@/lib/db").prisma;
  const ids: string[] = [];

  beforeAll(async () => {
    server = await import("@/lib/reviews/server");
    levels = await import("@/lib/level-lessons/server");
    ({ prisma } = await import("@/lib/db"));
    // Said once here, or each test fails on a missing row without saying why.
    if ((await prisma.vocabulary.count()) === 0 || (await prisma.kanji.count()) === 0) {
      throw new Error("These tests need the word and kanji lists in the database. See \"Words and kanji\" in docs/development.md.");
    }
  });
  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: { in: ids } } });
  });

  /** A learner who finished the path's stages and has met every N5 word and kanji, none of them due. */
  async function finished(studyWay: string | null) {
    const { id } = await prisma.user.create({ data: { email: `${crypto.randomUUID()}@example.test`, knowsKana: true, studyWay } });
    ids.push(id);
    const [words, kanji] = await Promise.all([
      prisma.vocabulary.findMany({ where: { level: "N5" }, select: { id: true } }),
      prisma.kanji.findMany({ where: { jlpt: "N5" }, select: { character: true } }),
    ]);
    const met = [...words.map((w) => ["word", w.id]), ...kanji.map((k) => ["kanji", k.character])];
    await prisma.reviewItem.createMany({
      data: met.map(([kind, itemId]) => ({ userId: id, kind, itemId, stage: 3, dueAt: LATER, lastReviewedAt: new Date(0), createdAt: new Date(0) })),
    });
    await prisma.grammarProgress.create({ data: { userId: id, grammarId: "path_32", level: "Path", status: "mastered" } });
    return { id, knowsKana: true, japaneseLevel: "Complete Beginner", dailyVocabGoal: 10, studyWay };
  }

  const levelOf = async (itemId: string) =>
    (await prisma.vocabulary.findUnique({ where: { id: itemId } }))?.level ??
    (await prisma.kanji.findUnique({ where: { character: itemId } }))?.jlpt;

  it("carries on with N4 words and kanji once N5 runs out", async () => {
    const { plan, level, stage } = await server.loadLesson(await finished("steady"), clock);
    expect(stage).toBeUndefined();
    expect(level).toBe("N4");
    expect(plan.fresh.map((i) => i.kind)).toEqual(["word", "word", "word", "word", "kanji", "word", "word", "word", "word", "kanji"]);
    for (const item of plan.fresh) expect(await levelOf(item.itemId)).toBe("N4");
  });

  it("gives only words to a learner whose lesson has no kanji", async () => {
    const { plan } = await server.loadLesson(await finished(null), clock);
    expect(plan.fresh.map((i) => i.kind)).toEqual(Array(10).fill("word"));
  });

  it("starts after the level the learner passed", async () => {
    const user = { ...(await finished("steady")), japaneseLevel: "Passed N3" };
    const { plan, level } = await server.loadLesson(user, clock);
    expect(level).toBe("N2");
    for (const item of plan.fresh) expect(await levelOf(item.itemId)).toBe("N2");
  });

  it("gives a kanji card its reading, and asks it again when it is due", async () => {
    const user = await finished("steady");
    const first = (await server.loadLesson(user, clock)).plan.fresh;
    const kanji = first.find((i) => i.kind === "kanji");
    expect(kanji).toMatchObject({ kind: "kanji", reading: expect.stringMatching(/[ぁ-ヿ]/), meaning: expect.stringMatching(/[a-z]/) });
    await server.addToReviews(user.id, { kind: "kanji", itemId: kanji!.itemId });
    const { plan } = await server.loadLesson(user, { now: new Date(Date.now() + 2000), offset: -480 });
    expect(plan.reviews).toContainEqual(expect.objectContaining({ itemId: kanji!.itemId, kind: "kanji" }));
    expect(plan.fresh.map((i) => i.itemId)).not.toContain(kanji!.itemId);
  });

  it("teaches a new account that passed N5 in the skip test its N4 words and kanji at once", async () => {
    const { id } = await prisma.user.create({
      data: { email: `${crypto.randomUUID()}@example.test`, knowsKana: true, studyWay: "steady", japaneseLevel: "Passed N5" },
    });
    ids.push(id);
    const { plan, level } = await server.loadLesson({ id, knowsKana: true, japaneseLevel: "Passed N5", dailyVocabGoal: 5, studyWay: "steady" }, clock);
    expect(level).toBe("N4");
    expect(plan.fresh.map((i) => i.kind)).toEqual(["word", "word", "word", "word", "kanji"]);
  });

  it("moves to the next level when one runs out", async () => {
    const all = await prisma.vocabulary.findMany({ where: { level: "N4" }, select: { id: true } });
    const items = await levels.loadLevelItems(["N4", "N3"], new Set(all.map((w) => w.id)), 5, false);
    expect(items.map((i) => i.level)).toEqual(Array(5).fill("N3"));
  });
});
