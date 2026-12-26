// Where a learner is on the path. Pure functions.
import type { Marked } from "@/lib/learn/status";
import { getPoint } from "./points";
import type { StudyWay } from "@/lib/settings";
import { LAST_LETTER_STAGE, LAST_SKIPPED_STAGE, STAGES, type Stage } from "./stages";

export const CHECK_QUESTIONS = 10;
export const CHECK_PASS = 8;
const WORDS_PER_LESSON = 10;

/** How a finished check, and a finished lesson on combined letters, are named in GrammarProgress. */
export const stageMark = (stage: number) => `path_${stage}`;
export const combinedMark = (stage: number) => `path_${stage}_combined`;

export interface PathLesson {
  id: string;
  title: string;
  detail: string;
  /** The title or detail is Japanese. */
  japanese?: "title" | "detail";
  href: string;
  done: boolean;
}

export type StageState = "done" | "current" | "ahead";

export interface StageProgress {
  stage: Stage;
  state: StageState;
  lessons: PathLesson[];
}

export interface PathInput {
  knowsKana: boolean;
  /** Letters by script and row, in teaching order, without the ones that are never asked. */
  letters: Array<{ id: string; character: string; type: string; row: string }>;
  /** Vocabulary id by "word/reading". */
  wordIds: ReadonlyMap<string, string>;
  /** Letters written from memory at least once. */
  written: ReadonlySet<string>;
  /** Words studied at least once. */
  studied: ReadonlySet<string>;
  marks: ReadonlyMap<string, Marked>;
  /** Medium and hardcore learn both kana scripts side by side. */
  way?: StudyWay | null;
  /** The learner passed N5 or higher in the skip test: the stages up to LAST_SKIPPED_STAGE are behind them. */
  allDone?: boolean;
}

/** Hiragana and katakana together: from the start, rather than one after the other. */
const sideBySide = (way: StudyWay | null | undefined) => way === "medium" || way === "hardcore";

/**
 * Where a letter comes in the order of learning, as a stage number. Side by
 * side, a katakana letter comes with the hiragana of the same row.
 */
function turn(letter: { type: string; row: string }, together: boolean): number {
  const script = together ? "hiragana" : letter.type;
  return STAGES.find((s) => s.letters?.script === script && s.letters.rows.includes(letter.row))?.number ?? 0;
}

/** Splits a list into even groups of ten or fewer. */
export function wordGroups(words: string[]): string[][] {
  const count = Math.ceil(words.length / WORDS_PER_LESSON);
  const size = Math.ceil(words.length / Math.max(1, count));
  return Array.from({ length: count }, (_, i) => words.slice(i * size, (i + 1) * size));
}

function lessonsOf(stage: Stage, input: PathInput): PathLesson[] {
  const { script, rows, combined } = stage.letters ?? { script: "hiragana", rows: [], combined: false };
  const letters = rows.map((row): PathLesson => {
    const inRow = input.letters.filter((l) => l.type === script && l.row === row);
    return {
      id: `row_${row}`,
      title: inRow.map((l) => l.character).join(" "),
      detail: "Trace each one, then write it from memory",
      japanese: "title",
      href: `/lesson?row=${row}&script=${script}`,
      done: inRow.every((l) => input.written.has(l.id)),
    };
  });
  const joined: PathLesson[] = combined
    ? [{
        id: "combined",
        title: "Combined letters",
        detail: script === "hiragana" ? "きゃ, しゅ, ちょ" : "キャ, シュ, チョ",
        japanese: "detail",
        href: `/path/${stage.number}/combined`,
        done: input.marks.has(combinedMark(stage.number)),
      }]
    : [];
  const words = wordGroups(stage.words).map((group, i): PathLesson => ({
    id: `words_${i + 1}`,
    title: `${group.length} ${i > 0 ? "more " : ""}words`,
    detail: `${group.slice(0, 3).map((word) => word.split("/")[1]).join(", ")}…`,
    japanese: "detail",
    href: `/lesson?stage=${stage.number}&words=${i + 1}`,
    // Someone who passed N5 knows these words already.
    done: input.allDone === true || group.every((word) => {
      const id = input.wordIds.get(word);
      return !id || input.studied.has(id);
    }),
  }));
  const patterns = stage.patterns.flatMap((id): PathLesson[] => {
    const point = getPoint(id);
    if (!point) return [];
    return [{ id, title: point.title, detail: point.meaning, japanese: "title", href: `/path/${stage.number}/${id}`, done: (input.marks.get(id) ?? "unlearned") !== "unlearned" }];
  });
  // Words and patterns take turns, so a stage never opens with a wall of either.
  const [first = [], ...rest] = [words.slice(0, 1), patterns.slice(0, Math.ceil(patterns.length / 2)), words.slice(1), patterns.slice(Math.ceil(patterns.length / 2))];
  return [...letters, ...joined, ...first, ...rest.flat()];
}

/**
 * A stage is done when its check, or a later one, was passed. A letter stage is
 * also done once all its lessons are, or once its letters were written from
 * memory and the learner has moved on to later ones: people who learned their
 * letters before the path existed are not sent back for a few words.
 */
export function buildPath(input: PathInput): StageProgress[] {
  const passed = Math.max(input.allDone ? LAST_SKIPPED_STAGE : 0, input.knowsKana ? LAST_LETTER_STAGE : 0, ...STAGES.filter((s) => input.marks.get(stageMark(s.number)) === "mastered").map((s) => s.number));
  const together = sideBySide(input.way);
  const furthest = Math.max(0, ...input.letters.filter((l) => input.written.has(l.id)).map((l) => turn(l, together)));
  const withLessons = STAGES.map((stage) => {
    const lessons = lessonsOf(stage, input);
    const letterLessons = lessons.filter((l) => l.id === "combined" || l.id.startsWith("row_"));
    const finished = stage.letters !== undefined && letterLessons.every((l) => l.done) && (stage.number < furthest || lessons.every((l) => l.done));
    return { stage, lessons, done: stage.number <= passed || finished };
  });
  const current = withLessons.find((s) => !s.done)?.stage.number;
  return withLessons.map(({ stage, lessons, done }) => ({
    stage,
    lessons,
    state: done ? "done" : stage.number === current ? "current" : "ahead",
  }));
}

/** The stage being studied, or undefined once all are done. */
export const currentStage = (path: StageProgress[]): StageProgress | undefined => path.find((s) => s.state === "current");

export type NewItem = { kind: "kana" | "word" | "kanji"; itemId: string };

/** One kanji after this many letters and words. */
const KANJI_EVERY = 4;

/**
 * What the daily lesson teaches next: the current stage's letters and words,
 * then those of the stages after it, with kanji woven in where the learner's way
 * puts them. Pass no kanji and there are none.
 */
export function newItems(
  path: StageProgress[],
  input: Pick<PathInput, "letters" | "wordIds" | "way" | "allDone">,
  started: ReadonlySet<string>,
  kanji: readonly string[] = [],
): NewItem[] {
  const lettersOf = (script: string, row: string) =>
    input.letters.filter((l) => l.type === script && l.row === row).map((l): NewItem => ({ kind: "kana", itemId: l.id }));
  const wordsOf = (stage: Stage) =>
    stage.words.flatMap((word): NewItem[] => {
      const itemId = input.wordIds.get(word);
      return itemId ? [{ kind: "word", itemId }] : [];
    });

  const together = sideBySide(input.way);
  const doneRows = new Set(path.filter((s) => s.state === "done").flatMap(({ stage }) =>
    stage.letters?.rows.map((row) => `${stage.letters!.script}_${row}`) ?? []));
  const toLearn = (script: string, row: string) => (doneRows.has(`${script}_${row}`) ? [] : lettersOf(script, row));
  const main = path
    .flatMap(({ stage, state }): NewItem[] => {
      const { script, rows } = stage.letters ?? { script: "hiragana", rows: [] as string[] };
      // Side by side, katakana letters are taught with their hiragana row, and
      // their own stage keeps only its words.
      let letters: NewItem[] = [];
      if (together && script === "hiragana") {
        letters = rows.flatMap((row) => {
          const hira = toLearn("hiragana", row);
          const kata = toLearn("katakana", row);
          return Array.from({ length: Math.max(hira.length, kata.length) }, (_, i) => [hira[i], kata[i]].filter(Boolean)).flat();
        });
      } else if (!together) {
        letters = rows.flatMap((row) => toLearn(script, row));
      }
      return [...letters, ...(state === "done" || input.allDone ? [] : wordsOf(stage))];
    })
    .filter((item) => !started.has(item.itemId));

  const waiting = kanji.filter((itemId) => !started.has(itemId)).map((itemId): NewItem => ({ kind: "kanji", itemId }));
  // Hardcore meets kanji from the first day, the others once the kana are started.
  const from = input.way === "hardcore" ? 0 : main.findLastIndex((item) => item.kind === "kana") + 1;
  const woven = main.slice(0, from);
  main.slice(from).forEach((item, i) => {
    woven.push(item);
    if (i % KANJI_EVERY === KANJI_EVERY - 1) woven.push(...waiting.splice(0, 1));
  });
  return [...woven, ...waiting];
}
