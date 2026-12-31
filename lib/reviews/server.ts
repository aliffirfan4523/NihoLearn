// Reviews for one learner: reading, planning and saving. Server only.
import type { Prisma } from "@prisma/client";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import kanjiReadings from "@/lib/data/kanji-readings.json";
import { findKanjiStrokes, cardReading } from "@/lib/learn/kanji";
import { fitsFish, type LessonWord, type StartedLetter } from "@/lib/town25-learning";
import { passedLevel, pastN5, studyLevel } from "@/lib/level";
import { levelsToTeach, type BeyondLevel } from "@/lib/level-lessons/order";
import { loadLevelItems } from "@/lib/level-lessons/server";
import { readStudyWay } from "@/lib/settings";
import { KANJI_SHOPS } from "@/lib/street/shops";
import { BASIC_ROWS } from "@/lib/kana-groups";
import { currentStage, newItems, wordGroups, type StageProgress } from "@/lib/path/progress";
import { getPathWordIds, getSingleKana, loadPath, skippedKana } from "@/lib/path/server";
import { LAST_LETTER_STAGE, STAGES, getStage } from "@/lib/path/stages";
import { getStoryWord } from "@/lib/stories/words";
import type { Point } from "@/lib/strokes";
import { wordInLines, type VideoLine } from "@/lib/videos/model";
import { BREAK_DAYS, CHECK_LETTERS, NEW_LETTERS, letterOrder, newPerDay, planLesson, type LessonItem, type KanjiCard, type LessonPlan, type Letter, type StartingPoint, type WordCard } from "./lesson";
import { KNOWN_STAGE, addDays, applyAnswer, dayStart, daysBetween, localDay, type Day, type ReviewState } from "./schedule";
import { findSentences } from "@/lib/practice/heard";
import { GAPS } from "@/lib/practice/n5-points";
import type { IncomingAnswer, ReviewKind } from "./types";
import { levelWords, type LevelWord } from "./level-words";
import { DAILY_WORDS, findDailyWord, pickDailyWord, type DailyWord } from "./word-of-the-day";

export interface Clock {
  now: Date;
  /** Date.getTimezoneOffset() on the learner's device: -480 for UTC+8. */
  offset: number;
}

interface Learner {
  id: string;
  knowsKana: boolean;
  japaneseLevel: string;
  /** The number of new letters or words a day, from Settings. */
  dailyVocabGoal: number;
  /** Kanji are only part of the daily lesson once this is picked. */
  studyWay?: string | null;
}

/** The answer to the first question is kept in the existing profile fields. */
export const SOME_KANA = "Some Hiragana";

export function startingPoint(user: Learner): StartingPoint {
  if (user.knowsKana) return "all";
  return user.japaneseLevel === SOME_KANA ? "some" : "nothing";
}

/** The learner's clock, from the time zone cookie AppShell sets. UTC until it is set. */
export async function learnerClock(): Promise<Clock> {
  const offset = Number((await cookies()).get("x-timezone-offset")?.value);
  return { now: new Date(), offset: Number.isInteger(offset) && Math.abs(offset) <= 14 * 60 ? offset : 0 };
}

// ─── Looking items up ────────────────────────────────────────────────────────

type WordInfo = { text: string; reading: string; meaning: string };

const first = (list: string) => list.split(/;\s*/)[0];

function vocabularyInfo(row: { word: string; reading: string; meaning: string }): WordInfo {
  // Some meanings in the word lists end in a note between dashes.
  return { text: first(row.word), reading: first(row.reading), meaning: row.meaning.replace(/;?\s*--.*?--/g, "").trim() };
}

/** Text, reading and meaning by item id. Unknown ids are left out. */
export async function findWords(itemIds: string[]): Promise<Map<string, WordInfo>> {
  const found = new Map<string, WordInfo>();
  const inTable: string[] = [];
  const inVideos: string[] = [];
  for (const id of itemIds) {
    if (id.startsWith("video:")) inVideos.push(id);
    else if (!id.startsWith("story:")) inTable.push(id);
    else {
      const word = getStoryWord(id);
      if (word) found.set(id, word);
    }
  }
  if (inTable.length > 0) {
    for (const row of await prisma.vocabulary.findMany({ where: { id: { in: inTable } } })) found.set(row.id, vocabularyInfo(row));
  }
  if (inVideos.length > 0) {
    // "video:<YouTube id>:<word>|<reading>"
    const videoOf = (id: string) => id.split(":")[1];
    const videos = await prisma.video.findMany({ where: { id: { in: [...new Set(inVideos.map(videoOf))] } }, select: { id: true, lines: true } });
    for (const id of inVideos) {
      const video = videos.find((v) => v.id === videoOf(id));
      const word = video && wordInLines(video.lines as unknown as VideoLine[], id);
      if (word) found.set(id, word);
    }
  }
  return found;
}

/** Daily words with the id of their row in Vocabulary, whose ids differ between imports. */
async function findDailyWordIds(): Promise<Map<string, string>> {
  const rows = await prisma.vocabulary.findMany({
    where: { level: "N5", OR: DAILY_WORDS.map((d) => ({ word: { startsWith: d.word } })) },
    select: { id: true, word: true, reading: true },
    orderBy: { id: "asc" },
  });
  const ids = new Map<string, string>();
  for (const daily of DAILY_WORDS) {
    const row = rows.find((r) => r.word.split(/;\s*/).includes(daily.word) && r.reading.split(/;\s*/).includes(daily.reading));
    if (row) ids.set(daily.word, row.id);
  }
  return ids;
}

type KanaRow = Awaited<ReturnType<typeof getSingleKana>>[number];

// The stored hints end in shouted sounds and emoji, which read badly aloud.
export function tidyHint(hint: string): string {
  return hint.split(" Also ")[0].replace(/\p{Extended_Pictographic}/gu, "").trim();
}

export function tidyMeaning(meaning: string): string {
  return meaning.split(" / ")[0].replace(/\s*\(.*\)/, "").trim();
}

async function toLetters(kana: KanaRow[], lastDays: Map<string, Day>): Promise<Map<string, Letter>> {
  const notes = await prisma.kanaMnemonic.findMany({ where: { character: { in: kana.map((k) => k.character) } } });
  const byCharacter = new Map(notes.map((n) => [n.character, n]));
  return new Map(
    kana.map((k) => {
      const note = byCharacter.get(k.character);
      return [k.id, {
        kind: "kana",
        itemId: k.id,
        character: k.character,
        script: k.type === "katakana" ? "katakana" : "hiragana",
        romaji: k.romaji,
        lastDay: lastDays.get(k.id) ?? null,
        hint: note && tidyHint(note.mnemonic),
        example: note && { word: note.word, romaji: note.wordRomaji, meaning: tidyMeaning(note.meaning) },
      }];
    })
  );
}

// ─── Planning ────────────────────────────────────────────────────────────────

export interface LoadedLesson {
  plan: LessonPlan;
  /** The letters that come after this lesson's. */
  upcoming: Letter[];
  /** The stage the new items come from. Undefined once the path is finished. */
  stage: StageProgress | undefined;
  /** Set when new words or kanji come from the N4 to N1 lists. */
  level?: BeyondLevel;
}

export async function loadLesson(user: Learner, clock: Clock, options: { more?: boolean } = {}): Promise<LoadedLesson> {
  const today = localDay(clock.now, clock.offset);
  const startOfDay = dayStart(today, clock.offset);
  const way = readStudyWay(user.studyWay);
  const [items, kana, wordIds, oldProgress, kanjiOrder] = await Promise.all([
    prisma.reviewItem.findMany({
      where: { userId: user.id, kind: { in: ["kana", "word", "kanji"] } },
      // Missed items have the lowest stage, so they come first within a day.
      orderBy: [{ dueAt: "asc" }, { stage: "asc" }, { learnedAt: { sort: "asc", nulls: "first" } }, { itemId: "asc" }],
    }),
    getSingleKana(),
    getPathWordIds(),
    prisma.kanaProgress.findMany({ where: { userId: user.id, status: { not: "unlearned" } }, select: { kanaId: true } }),
    // Someone past N5 is not taught its kanji again.
    way && !pastN5(user.japaneseLevel) ? getKanjiOrder() : [],
  ]);

  const lastDays = new Map(items.flatMap((i) => (i.lastReviewedAt ? [[i.itemId, localDay(i.lastReviewedAt, clock.offset)] as const] : [])));
  const due = items.filter((i) => i.dueAt < dayStart(addDays(today, 1), clock.offset));
  const started = new Set(items.map((i) => i.itemId));
  // Letters skipped by the test are not taught.
  if (passedLevel(user.japaneseLevel)) for (const id of skippedKana(kana, items)) started.add(id);
  const practisedBefore = new Set(oldProgress.map((p) => p.kanaId));

  const start = startingPoint(user);
  const path = await loadPath(user, items);
  const stage = currentStage(path);
  const waiting = newItems(path, { letters: kana, wordIds, way, allDone: pastN5(user.japaneseLevel) }, started, kanjiOrder);
  const dailyIds = new Set((await findDailyWordIds()).values());
  // Words saved from a story but not studied yet do not use up today's new ones,
  // and neither does the word of the day while letters are being learned.
  const startedToday = items.filter((i) =>
    i.lastReviewedAt && i.createdAt >= startOfDay && !(waiting[0]?.kind === "kana" && dailyIds.has(i.itemId))).length;

  const dueIds = new Set(due.map((i) => i.itemId));
  const perDay = newPerDay(user.dailyVocabGoal);
  // Enough for a day of checks, plus the letters that follow.
  const soon = waiting.slice(0, (perDay * CHECK_LETTERS) / NEW_LETTERS + NEW_LETTERS);
  const soonLetters = new Set(soon.filter((i) => i.kind === "kana").map((i) => i.itemId));
  // When the path has less than a day's worth left, N4 and later follow it.
  const beyond = soon.length < perDay ? await loadLevelItems(levelsToTeach(user.japaneseLevel), started, perDay, way !== null) : [];
  const asked = [...due, ...soon, ...beyond];
  const [letters, words, extraWords, kanji] = await Promise.all([
    toLetters(kana.filter((k) => dueIds.has(k.id) || soonLetters.has(k.id)), lastDays),
    findWords(asked.filter((i) => i.kind === "word").map((i) => i.itemId)),
    // After the last stage come the words the path left out.
    soon.length < perDay && !pastN5(user.japaneseLevel) ? loadNewWords(new Set([...started, ...wordIds.values()]), perDay) : [],
    toKanji(asked.filter((i) => i.kind === "kanji").map((i) => i.itemId), lastDays),
  ]);

  const lettersOnly = letterWordIds(wordIds);
  const learningLetters = stage !== undefined && stage.stage.number <= LAST_LETTER_STAGE;
  const toItem = (row: { kind: string; itemId: string }): LessonItem | undefined => {
    if (row.kind === "kana") {
      const letter = letters.get(row.itemId);
      return letter && { ...letter, tryFirst: !started.has(row.itemId) && practisedBefore.has(row.itemId) };
    }
    if (row.kind === "kanji") return kanji.get(row.itemId);
    const word = words.get(row.itemId);
    if (!word) return undefined;
    return toCard(row.itemId, word, lastDays.get(row.itemId) ?? null, learningLetters && lettersOnly.has(row.itemId));
  };

  const next = [...soon.flatMap((i) => toItem(i) ?? []), ...extraWords, ...beyond.flatMap((i) => toItem(i) ?? [])];
  const plan = planLesson({
    due: due.flatMap((i) => toItem(i) ?? []),
    next,
    startedToday,
    start,
    perDay,
    more: options.more,
    afterBreak: awayFor(items, today, clock.offset) > BREAK_DAYS,
  });
  const inPlan = new Set(plan.fresh.map((f) => f.itemId));
  const upcoming = next.filter((item): item is Letter => item.kind === "kana" && !inPlan.has(item.itemId));
  const level = beyond.find((i) => inPlan.has(i.itemId))?.level;
  return { plan, upcoming: upcoming.slice(0, NEW_LETTERS), stage, level };
}

/** Days since something was last reviewed, before today. 0 for someone who has not started. */
function awayFor(items: { lastReviewedAt: Date | null }[], today: Day, offset: number): number {
  const startOfDay = dayStart(today, offset).getTime();
  const last = Math.max(0, ...items.map((i) => i.lastReviewedAt?.getTime() ?? 0).filter((at) => at < startOfDay));
  return last ? daysBetween(localDay(new Date(last), offset), today) : 0;
}

// The kanji town's order first, so its shops open early, then the rest of N5.
let kanjiOrder: Promise<string[]> | undefined;

function getKanjiOrder(): Promise<string[]> {
  kanjiOrder ??= prisma.kanji
    .findMany({ where: { jlpt: "N5" }, select: { character: true }, orderBy: [{ frequency: { sort: "asc", nulls: "last" } }, { character: "asc" }] })
    .then(async (rows) => {
      const order = [...new Set([...KANJI_SHOPS.flatMap((shop) => shop.letters), ...rows.map((r) => r.character)])];
      const listed = new Set(rows.map((r) => r.character));
      const strokes = await findKanjiStrokes(order);
      return order.filter((character) => listed.has(character) && strokes[character]);
    })
    .catch((error) => {
      kanjiOrder = undefined;
      throw error;
    });
  return kanjiOrder;
}

/** Reading by character, and from N4 on a meaning. */
const readings: Partial<Record<string, string[]>> = kanjiReadings;

async function toKanji(characters: string[], lastDays: Map<string, Day>): Promise<Map<string, KanjiCard>> {
  if (characters.length === 0) return new Map();
  const [rows, strokes] = await Promise.all([
    prisma.kanji.findMany({ where: { character: { in: characters } }, select: { character: true, meaning: true, onyomi: true, kunyomi: true } }),
    findKanjiStrokes(characters),
  ]);
  return new Map(rows.flatMap((row) => {
    const { character } = row;
    return strokes[character]
      ? [[character, {
          kind: "kanji" as const,
          itemId: character,
          character,
          ...kanjiFace(row),
          strokes: strokes[character],
          lastDay: lastDays.get(character) ?? null,
        }] as const]
      : [];
  }));
}

/** What a kanji's card says. Readings come from our own KANJIDIC list: the table's are wrong for many kanji. */
function kanjiFace({ character, meaning, onyomi, kunyomi }: { character: string; meaning: string; onyomi: string | null; kunyomi: string | null }) {
  return {
    meaning: readings[character]?.[1] ?? meaning.split(/[;,]\s*/).slice(0, 2).join(", "),
    reading: readings[character]?.[0] ?? cardReading(kunyomi, onyomi),
  };
}

/** Every kanji of the levels these ones belong to, as their cards show them: wrong answers for practice. */
export async function getKanjiPool(characters: string[]) {
  if (characters.length === 0) return [];
  const levels = await prisma.kanji.findMany({ where: { character: { in: characters } }, select: { jlpt: true }, distinct: ["jlpt"] });
  const rows = await prisma.kanji.findMany({
    where: { jlpt: { in: levels.map((l) => l.jlpt) } },
    select: { character: true, meaning: true, onyomi: true, kunyomi: true },
  });
  return rows.map((row) => ({ itemId: row.character, character: row.character, ...kanjiFace(row) }));
}

/** A learner still on the letters sees a word in kana, unless there is a picture hint for its kanji. */
function toCard(itemId: string, word: WordInfo, lastDay: Day | null, inKana: boolean): WordCard {
  const hint = findDailyWord(word.text)?.hint;
  return { kind: "word", itemId, ...word, text: inKana && !hint ? word.reading : word.text, lastDay, hint };
}

/** Ids of the words that belong to the letter stages. */
const letterWordIds = (wordIds: ReadonlyMap<string, string>) =>
  new Set(STAGES.slice(0, LAST_LETTER_STAGE).flatMap((s) => s.words.flatMap((word) => wordIds.get(word) ?? [])));

/** One group of a stage's words: the ones not studied yet, or all of them again when none are left. */
export async function loadStageWords(userId: string, stageNumber: number, group: number, clock: Clock): Promise<LessonPlan | null> {
  const stage = getStage(stageNumber);
  const keys = stage && wordGroups(stage.words)[group - 1];
  if (!keys) return null;
  const wordIds = await getPathWordIds();
  const ids = keys.flatMap((key) => wordIds.get(key) ?? []);
  const [words, items] = await Promise.all([
    findWords(ids),
    prisma.reviewItem.findMany({ where: { userId, kind: "word", itemId: { in: ids }, lastReviewedAt: { not: null } } }),
  ]);
  const lastDays = new Map(items.map((i) => [i.itemId, localDay(i.lastReviewedAt!, clock.offset)]));
  const cards = ids.flatMap((itemId): WordCard[] => {
    const word = words.get(itemId);
    if (!word) return [];
    return [toCard(itemId, word, lastDays.get(itemId) ?? null, stageNumber <= LAST_LETTER_STAGE)];
  });
  if (cards.length === 0) return null;
  const fresh = cards.filter((card) => card.lastDay === null);
  return { reviews: fresh.length > 0 ? [] : cards, fresh, check: false, waiting: 0 };
}

/** Words with a memory hint first, then the rest of the N5 list in a fixed, mixed order. */
async function loadNewWords(started: ReadonlySet<string>, count: number): Promise<WordCard[]> {
  const dailyIds = await findDailyWordIds();
  const cards: WordCard[] = [];
  for (const daily of DAILY_WORDS) {
    const itemId = dailyIds.get(daily.word);
    if (itemId && !started.has(itemId)) {
      cards.push({ kind: "word", itemId, text: daily.word, reading: daily.reading, meaning: daily.meaning, hint: daily.hint, lastDay: null });
    }
  }
  if (cards.length >= count) return cards;

  const skip = [...started, ...dailyIds.values()];
  const rows = await prisma.$queryRaw<Array<{ id: string; word: string; reading: string; meaning: string }>>`
    SELECT "id", "word", "reading", "meaning" FROM "Vocabulary"
    WHERE "level" = 'N5' AND "word" NOT LIKE '%～%' AND NOT ("id" = ANY(${skip}))
    ORDER BY md5("id") LIMIT ${count}`;
  return [...cards, ...rows.map((r): WordCard => ({ kind: "word", itemId: r.id, ...vocabularyInfo(r), lastDay: null }))];
}

/** Ids of the letters and words due by the end of tomorrow. */
export async function loadDueTomorrow(userId: string, clock: Clock): Promise<string[]> {
  const dayAfter = addDays(localDay(clock.now, clock.offset), 2);
  const items = await prisma.reviewItem.findMany({
    where: { userId, kind: { in: ["kana", "word", "kanji"] }, dueAt: { lt: dayStart(dayAfter, clock.offset) } },
    select: { itemId: true },
  });
  return items.map((i) => i.itemId);
}

/** One letter to practise on its own, or null if it isn't one we can check. */
export async function loadLetter(userId: string, itemId: string, clock: Clock): Promise<Letter | null> {
  const [kana, item] = await Promise.all([
    getSingleKana(),
    prisma.reviewItem.findUnique({ where: { userId_kind_itemId: { userId, kind: "kana", itemId } } }),
  ]);
  const row = kana.find((k) => k.id === itemId);
  if (!row) return null;
  const last = item?.lastReviewedAt ? new Map([[itemId, localDay(item.lastReviewedAt, clock.offset)]]) : new Map<string, Day>();
  return (await toLetters([row], last)).get(itemId) ?? null;
}

/**
 * One kana row on its own, for "Practise this row". New letters are taught and
 * the ones not yet written from memory are asked. When all are written, the
 * whole row is asked.
 */
export async function loadRow(userId: string, row: string, script: "hiragana" | "katakana", clock: Clock): Promise<LessonPlan | null> {
  const kana = (await getSingleKana()).filter((k) => k.row === row && k.type === script);
  if (kana.length === 0) return null;
  const items = await prisma.reviewItem.findMany({ where: { userId, kind: "kana", itemId: { in: kana.map((k) => k.id) } } });
  const byId = new Map(items.map((i) => [i.itemId, i]));
  const lastDays = new Map(items.flatMap((i) => (i.lastReviewedAt ? [[i.itemId, localDay(i.lastReviewedAt, clock.offset)] as const] : [])));
  const letters = await toLetters(kana, lastDays);
  const pick = (test: (id: string) => boolean) => kana.filter((k) => test(k.id)).map((k) => letters.get(k.id)!);

  const fresh = pick((id) => !byId.has(id));
  const unwritten = pick((id) => byId.has(id) && !byId.get(id)!.learnedAt);
  const reviews = fresh.length + unwritten.length > 0 ? unwritten : pick(() => true);
  return { reviews, fresh, check: false, waiting: 0 };
}

/** Kanji learned five at a time, in one fixed order for each level. */
export const KANJI_SET = 5;

/** Every kanji of a level that can be traced, in the order the sets teach them. */
export async function getKanjiLevel(level: string): Promise<string[]> {
  if (level === "N5") return getKanjiOrder();
  const rows = await prisma.kanji.findMany({ where: { jlpt: level }, select: { character: true }, orderBy: [{ frequency: { sort: "asc", nulls: "last" } }, { character: "asc" }] });
  const strokes = await findKanjiStrokes(rows.map((r) => r.character));
  return rows.map((r) => r.character).filter((character) => strokes[character]);
}

/**
 * One set of kanji on its own, from the Kanji section. New kanji are taught and the ones
 * not yet written from memory are asked. When all are written, the whole set is asked.
 */
export async function loadKanjiSet(userId: string, level: string, set: number, clock: Clock): Promise<LessonPlan | null> {
  const characters = (await getKanjiLevel(level)).slice((set - 1) * KANJI_SET, set * KANJI_SET);
  if (set < 1 || characters.length === 0) return null;
  const items = await prisma.reviewItem.findMany({ where: { userId, kind: "kanji", itemId: { in: characters } } });
  const byId = new Map(items.map((i) => [i.itemId, i]));
  const lastDays = new Map(items.flatMap((i) => (i.lastReviewedAt ? [[i.itemId, localDay(i.lastReviewedAt, clock.offset)] as const] : [])));
  const cards = await toKanji(characters, lastDays);
  const pick = (test: (id: string) => boolean) => characters.filter(test).flatMap((id) => cards.get(id) ?? []);

  const fresh = pick((id) => !byId.has(id));
  const unwritten = pick((id) => byId.has(id) && !byId.get(id)!.learnedAt);
  const reviews = fresh.length + unwritten.length > 0 ? unwritten : pick(() => true);
  return { reviews, fresh, check: false, waiting: 0 };
}

// ─── Saving answers ──────────────────────────────────────────────────────────

const MISTAKES: readonly string[] = ["order", "direction", "shape"];
const MAX_STROKES = 12;
const MAX_POINTS = 400;

export function isAnswer(value: unknown): value is IncomingAnswer {
  if (typeof value !== "object" || value === null) return false;
  const a = value as Record<string, unknown>;
  return (
    typeof a.clientId === "string" && a.clientId.length > 0 && a.clientId.length <= 64 &&
    typeof a.itemId === "string" && a.itemId.length > 0 && a.itemId.length <= 100 &&
    typeof a.correct === "boolean" &&
    typeof a.answeredAt === "string" && !Number.isNaN(Date.parse(a.answeredAt)) &&
    ((a.kind === "kana" && (a.mode === "trace" || a.mode === "write")) || (a.kind === "word" && a.mode === "read") || (a.kind === "kanji" && a.mode === "write") || ((a.kind === "grammar" || a.kind === "sentence") && a.mode === "read")) &&
    (a.mistake === undefined || MISTAKES.includes(a.mistake as string))
  );
}

function isInk(value: unknown): value is Point[][] {
  const inSquare = (n: unknown) => typeof n === "number" && n >= -20 && n <= 129;
  return (
    Array.isArray(value) && value.length > 0 && value.length <= MAX_STROKES &&
    value.every((stroke) =>
      Array.isArray(stroke) && stroke.length > 0 && stroke.length <= MAX_POINTS &&
      stroke.every((p) => Array.isArray(p) && p.length === 2 && p.every(inSquare)))
  );
}

const roundInk = (ink: Point[][]) => ink.map((s) => s.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]));

export async function recordAnswers(userId: string, answers: IncomingAnswer[], clock: Clock) {
  const idsOf = (kind: IncomingAnswer["kind"]) => [...new Set(answers.filter((a) => a.kind === kind).map((a) => a.itemId))];
  const [kana, words, kanji, heard] = await Promise.all([
    prisma.kana.findMany({ where: { id: { in: idsOf("kana") } }, select: { id: true } }),
    findWords(idsOf("word")),
    prisma.kanji.findMany({ where: { character: { in: idsOf("kanji") } }, select: { character: true } }),
    findSentences(idsOf("sentence")),
  ]);
  const exists: Record<IncomingAnswer["kind"], Set<string>> = {
    kana: new Set(kana.map((k) => k.id)),
    word: new Set(words.keys()),
    kanji: new Set(kanji.map((k) => k.character)),
    grammar: new Set(Object.keys(GAPS)),
    sentence: new Set(heard.keys()),
  };
  const known = answers.filter((a) => exists[a.kind].has(a.itemId));
  const unknown = answers.filter((a) => !exists[a.kind].has(a.itemId)).map((a) => a.itemId);

  let saved = 0;
  for (const answer of [...known].sort((a, b) => Date.parse(a.answeredAt) - Date.parse(b.answeredAt))) {
    if (await recordAnswer(userId, answer, clock)) saved++;
  }
  return { saved, unknown };
}

async function recordAnswer(userId: string, answer: IncomingAnswer, clock: Clock): Promise<boolean> {
  const { kind, itemId, mode, correct } = answer;
  const answeredAt = new Date(Math.min(Date.parse(answer.answeredAt), clock.now.getTime()));

  return prisma.$transaction(async (tx) => {
    // One answer at a time for each learner, so two tabs can't overwrite each other.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${userId}))`;
    const { count } = await tx.answer.createMany({
      data: [{ userId, kind, itemId, mode, correct, mistake: correct ? null : answer.mistake, clientId: answer.clientId, createdAt: answeredAt }],
      skipDuplicates: true,
    });
    if (count === 0) return false;
    if (mode === "trace" || kind === "grammar" || kind === "sentence") return true;

    const key = { userId_kind_itemId: { userId, kind, itemId } };
    const item = await tx.reviewItem.findUnique({ where: key });
    // An answer older than the last one we counted must not turn the clock back.
    if (item?.lastReviewedAt && item.lastReviewedAt > answeredAt) return true;

    const day = localDay(answeredAt, clock.offset);
    const before: ReviewState | null = item?.lastReviewedAt
      ? {
          stage: item.stage,
          lastDay: localDay(item.lastReviewedAt, clock.offset),
          dueDay: localDay(item.dueAt, clock.offset),
          learned: item.learnedAt !== null,
        }
      : null;
    const after = applyAnswer(before, { correct, day, alreadyKnew: answer.alreadyKnew });
    // Extra practice leaves lastDay alone, and with it the time of the last real review.
    const counted = !before || after.lastDay !== before.lastDay || after.dueDay !== before.dueDay || after.stage !== before.stage;
    const data = {
      stage: after.stage,
      dueAt: dayStart(after.dueDay, clock.offset),
      learnedAt: item?.learnedAt ?? (after.learned ? answeredAt : null),
      lastReviewedAt: counted ? answeredAt : item?.lastReviewedAt,
    };
    await tx.reviewItem.upsert({ where: key, update: data, create: { userId, kind, itemId, createdAt: answeredAt, ...data } });

    if (kind === "kana") {
      await raiseKanaProgress(tx, userId, itemId, after.stage, answeredAt);
      if (correct && isInk(answer.ink)) {
        const strokes = roundInk(answer.ink);
        await tx.kanaWriting.upsert({
          where: { userId_kanaId: { userId, kanaId: itemId } },
          update: { strokes },
          create: { userId, kanaId: itemId, strokes },
        });
      }
    }
    return true;
  });
}

/** Keeps the older progress pages in step. It only ever raises a status. */
async function raiseKanaProgress(tx: Prisma.TransactionClient, userId: string, kanaId: string, stage: number, at: Date) {
  const where = { userId_kanaId: { userId, kanaId } };
  const existing = await tx.kanaProgress.findUnique({ where });
  if (existing?.status === "mastered") return;
  const data = stage >= KNOWN_STAGE ? { status: "mastered", masteredAt: at } : { status: "reviewing" };
  await tx.kanaProgress.upsert({ where, update: data, create: { userId, kanaId, ...data } });
}

// ─── For stories and the street ──────────────────────────────────────────────

/** Saves an item for review, due straight away. Null when there is no such item. */
export async function addToReviews(userId: string, { kind, itemId }: { kind: ReviewKind; itemId: string }): Promise<{ added: boolean } | null> {
  const exists =
    kind === "kana" ? (await prisma.kana.count({ where: { id: itemId } })) > 0
    : kind === "kanji" ? (await prisma.kanji.count({ where: { character: itemId } })) > 0
    : (await findWords([itemId])).has(itemId);
  if (!exists) return null;
  const { count } = await prisma.reviewItem.createMany({ data: [{ userId, kind, itemId }], skipDuplicates: true });
  return { added: count > 0 };
}

/**
 * Which of these words are in reviews or learned, and which kanji are known.
 * Learned and known both mean the gap between reviews has reached three weeks.
 */
export async function getKnown(userId: string, { words, kanji }: { words: string[]; kanji: string[] }) {
  const [items, progress] = await Promise.all([
    prisma.reviewItem.findMany({
      where: { userId, OR: [{ kind: "word", itemId: { in: words } }, { kind: "kanji", itemId: { in: kanji } }] },
      select: { kind: true, itemId: true, stage: true },
    }),
    prisma.kanjiProgress.findMany({ where: { userId, status: "mastered", kanjiId: { in: kanji } }, select: { kanjiId: true } }),
  ]);
  const ofWords = items.filter((i) => i.kind === "word");
  return {
    inReviews: new Set(ofWords.map((i) => i.itemId)),
    learned: new Set(ofWords.filter((i) => i.stage >= KNOWN_STAGE).map((i) => i.itemId)),
    knownKanji: new Set([
      ...progress.map((p) => p.kanjiId),
      ...items.filter((i) => i.kind === "kanji" && i.stage >= KNOWN_STAGE).map((i) => i.itemId),
    ]),
  };
}

export interface WrittenRow {
  type: "hiragana" | "katakana";
  row: string;
  total: number;
  written: number;
  /** Every letter has been written from memory, or skipped by the test. A later miss never closes it. */
  open: boolean;
  /** `written` counts skipped letters too, so their houses open; `skipped` says which those are. */
  letters: Array<{ kanaId: string; character: string; written: boolean; skipped: boolean; strokes: Point[][] | null }>;
}

/** The ten basic rows of hiragana, then of katakana. */
export async function getWrittenRows(userId: string, rows: string[] = BASIC_ROWS, japaneseLevel = ""): Promise<WrittenRow[]> {
  const [kana, items, writing] = await Promise.all([
    prisma.kana.findMany({ where: { row: { in: rows } } }),
    prisma.reviewItem.findMany({ where: { userId, kind: "kana" }, select: { itemId: true, learnedAt: true } }),
    prisma.kanaWriting.findMany({ where: { userId }, select: { kanaId: true, strokes: true } }),
  ]);
  const written = new Set(items.filter((i) => i.learnedAt).map((i) => i.itemId));
  const skipped = new Set(passedLevel(japaneseLevel) ? skippedKana(kana, items) : []);
  const strokes = new Map(writing.map((w) => [w.kanaId, w.strokes as unknown as Point[][]]));
  const ordered = letterOrder(kana);

  return (["hiragana", "katakana"] as const).flatMap((type) =>
    rows.map((row) => {
      const letters = ordered
        .filter((k) => k.type === type && k.row === row)
        .map((k) => ({ kanaId: k.id, character: k.character, written: written.has(k.id) || skipped.has(k.id), skipped: skipped.has(k.id), strokes: strokes.get(k.id) ?? null }));
      const count = letters.filter((l) => l.written).length;
      return { type, row, total: letters.length, written: count, open: letters.length > 0 && count === letters.length, letters };
    })
  );
}

/** The kana and kanji that have a review schedule, by the character. Only these can count from the town. */
export async function getStartedLetters(userId: string): Promise<StartedLetter[]> {
  const items = await prisma.reviewItem.findMany({ where: { userId, kind: { in: ["kana", "kanji"] } }, select: { kind: true, itemId: true } });
  const ids = items.filter((i) => i.kind === "kana").map((i) => i.itemId);
  const kana = ids.length ? await prisma.kana.findMany({ where: { id: { in: ids } }, select: { id: true, character: true } }) : [];
  return [
    ...kana.map((k) => ({ letter: k.character, kind: "kana" as const, itemId: k.id })),
    ...items.filter((i) => i.kind === "kanji").map((i) => ({ letter: i.itemId, kind: "kanji" as const, itemId: i.itemId })),
  ];
}

/** The learner's latest words that are short enough and written in kana. */
export async function getTownWords(userId: string, most = 20): Promise<LessonWord[]> {
  const items = await prisma.reviewItem.findMany({ where: { userId, kind: "word" }, orderBy: { updatedAt: "desc" }, take: most * 3, select: { itemId: true } });
  const found = await findWords(items.map((i) => i.itemId));
  return items
    .flatMap(({ itemId }) => {
      const word = found.get(itemId);
      return word && fitsFish(word.reading) ? [{ word: word.reading, meaning: word.meaning }] : [];
    })
    .slice(0, most);
}

/** Every kanji written from memory, run together. A kanji's item id is the character itself. */
export async function getKnownKanji(userId: string) {
  const items = await prisma.reviewItem.findMany({ where: { userId, kind: "kanji", learnedAt: { not: null } }, select: { itemId: true } });
  return items.map((item) => item.itemId).join("");
}

/** Which of these kanji have been written from memory, with their model strokes. */
export async function getWrittenKanji(userId: string, characters: string[]) {
  const [learned, strokes] = await Promise.all([
    prisma.reviewItem.findMany({ where: { userId, kind: "kanji", itemId: { in: characters }, learnedAt: { not: null } }, select: { itemId: true } }),
    findKanjiStrokes(characters),
  ]);
  const written = new Set(learned.map((l) => l.itemId));
  return characters.map((character) => ({ character, written: written.has(character), strokes: null, model: strokes[character] ?? [] }));
}

// ─── Today ───────────────────────────────────────────────────────────────────

export interface DailyWordState {
  word: DailyWord;
  itemId: string | null;
  /** How it was answered today, if it was. */
  answered: boolean | null;
}

/** The ids of story words in the Vocabulary table, by written form. */
async function findLevelWordIds(words: LevelWord[]): Promise<Map<string, string>> {
  const rows = await prisma.vocabulary.findMany({
    where: { level: { in: [...new Set(words.map((w) => w.level))] }, OR: words.map((w) => ({ word: { startsWith: w.word } })) },
    select: { id: true, word: true, reading: true },
    orderBy: { id: "asc" },
  });
  const ids = new Map<string, string>();
  for (const word of words) {
    const row = rows.find((r) => r.word.split(/;\s*/).includes(word.word) && r.reading.split(/;\s*/).includes(word.reading));
    if (row) ids.set(word.word, row.id);
  }
  return ids;
}

export async function getDailyWord(userId: string, clock: Clock, japaneseLevel = ""): Promise<DailyWordState> {
  const today = localDay(clock.now, clock.offset);
  const startOfDay = dayStart(today, clock.offset);
  // Past N5 the beginner words are behind them.
  const harder = pastN5(japaneseLevel) ? levelWords(studyLevel(japaneseLevel)) : null;
  const ids = harder ? await findLevelWordIds(harder) : await findDailyWordIds();
  // A story word the list does not have could not be kept for review.
  const words = harder ? harder.filter((w) => ids.has(w.word)) : DAILY_WORDS;
  const met = await prisma.reviewItem.findMany({
    where: { userId, kind: "word", itemId: { in: [...ids.values()] }, createdAt: { lt: startOfDay } },
    select: { itemId: true },
  });
  const metIds = new Set(met.map((m) => m.itemId));
  const metBefore = new Set([...ids].filter(([, id]) => metIds.has(id)).map(([word]) => word));
  const word = pickDailyWord(today, metBefore, words);
  const itemId = ids.get(word.word) ?? null;
  const answer = itemId && (await prisma.answer.findFirst({
    where: { userId, kind: "word", itemId, createdAt: { gte: startOfDay } },
    orderBy: { createdAt: "desc" },
  }));
  return { word, itemId, answered: answer ? answer.correct : null };
}

const RECENT_TRIES = 5;
const SLIPPING_MISSES = 2;

async function findSlipping(userId: string) {
  const answers = await prisma.answer.findMany({
    where: { userId, kind: "kana", mode: "write" },
    orderBy: { createdAt: "desc" },
    take: 500,
    select: { itemId: true, correct: true, mistake: true },
  });
  const tries = new Map<string, typeof answers>();
  for (const a of answers) {
    const list = tries.get(a.itemId) ?? [];
    if (list.length < RECENT_TRIES) tries.set(a.itemId, [...list, a]);
  }
  let worst: { itemId: string; misses: number; tries: number; mistake: string | null } | null = null;
  for (const [itemId, list] of tries) {
    const missed = list.filter((a) => !a.correct);
    if (missed.length < SLIPPING_MISSES || missed.length <= (worst?.misses ?? 0)) continue;
    worst = { itemId, misses: missed.length, tries: list.length, mistake: missed.find((a) => a.mistake)?.mistake ?? null };
  }
  if (!worst) return null;
  const kana = await prisma.kana.findUnique({ where: { id: worst.itemId } });
  return kana && { ...worst, character: kana.character, romaji: kana.romaji };
}

/** The first day after today with something due. */
export async function getNextDue(userId: string, clock: Clock): Promise<Day | null> {
  const tomorrow = addDays(localDay(clock.now, clock.offset), 1);
  const next = await prisma.reviewItem.findFirst({
    where: { userId, kind: { in: ["kana", "word", "kanji"] }, dueAt: { gte: dayStart(tomorrow, clock.offset) } },
    orderBy: { dueAt: "asc" },
    select: { dueAt: true },
  });
  return next && localDay(next.dueAt, clock.offset);
}

export async function getToday(user: Learner, clock: Clock) {
  const today = localDay(clock.now, clock.offset);
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const [lesson, rows, word, slipping, answers, nextDue] = await Promise.all([
    loadLesson(user, clock),
    getWrittenRows(user.id, BASIC_ROWS, user.japaneseLevel),
    getDailyWord(user.id, clock, user.japaneseLevel),
    findSlipping(user.id),
    prisma.answer.findMany({ where: { userId: user.id, createdAt: { gte: dayStart(days[0], clock.offset) } }, select: { createdAt: true } }),
    getNextDue(user.id, clock),
  ]);
  const studied = new Set(answers.map((a) => localDay(a.createdAt, clock.offset)));
  return {
    today,
    ...lesson,
    rows,
    word,
    slipping,
    week: days.map((day) => ({ day, studied: studied.has(day) })),
    nextDue,
  };
}

export type TodayData = Awaited<ReturnType<typeof getToday>>;
