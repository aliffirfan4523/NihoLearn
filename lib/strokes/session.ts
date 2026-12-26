import { pathLength, resample, type Point } from "./geometry";
import { roundInk } from "./ink";
import { judgeStroke, referenceStrokes, strokeGap, type Strictness, type TraceMode, type Verdict } from "./judge";
import { kanaPaths } from "./kana-paths";
import { mistakeMessage, type Message } from "./messages";

export type MistakeKind = "order" | "direction" | "shape";
export type StrokeMistake = { stroke: number; kind: MistakeKind };

export type TraceResult = {
  character: string;
  mode: TraceMode;
  /**
   * Trace: finished. Memory: finished without help, missing no stroke twice.
   * One slip is forgiven because a finger stroke can be misjudged.
   */
  passed: boolean;
  /** Tapped "Show me", or was shown a stroke after three misses. */
  helpUsed: boolean;
  /** In the order they were made. */
  mistakes: StrokeMistake[];
  /** The learner's own accepted strokes. */
  ink: Point[][];
};

export type Session = {
  character: string;
  mode: TraceMode;
  romaji?: string;
  /** One SVG path for each stroke, in writing order. */
  paths: string[];
  references: Point[][];
  strictness?: Strictness;
  /** Lets the strokes come in any order, each drawn either way. */
  anyOrder: boolean;
  /** How many strokes are written. */
  index: number;
  /** The strokes still to write, from 0. The first one is guided. */
  left: number[];
  /** Any order only: the ways to read what is written so far, the closest first. */
  readings: Reading[];
  status: "drawing" | "mistake" | "done";
  message: Message;
  /** From memory only: the current stroke is being shown. */
  revealed: boolean;
  helpUsed: boolean;
  mistakes: StrokeMistake[];
  ink: Point[][];
};

/** Which stroke each line was, and the lines turned to run the same way as those strokes. */
type Reading = { used: number[]; lines: Point[][]; gap: number };

const SHORTEST_STROKE = 4;
/** Two lines alike can be read two ways until a later one settles it. */
const MOST_READINGS = 8;
const MISSES_BEFORE_HELP = 3;

export const canTrace = (character: string) => Object.hasOwn(kanaPaths, character);

export function startSession(
  character: string,
  mode: TraceMode,
  romaji?: string,
  paths = canTrace(character) ? kanaPaths[character] : [],
  strictness?: Strictness,
  anyOrder = false
): Session {
  if (paths.length === 0) throw new Error(`No stroke data for "${character}"`);
  const session: Session = {
    character,
    mode,
    romaji,
    paths,
    references: referenceStrokes(character, paths),
    strictness,
    anyOrder,
    index: 0,
    left: paths.map((_, i) => i),
    readings: [{ used: [], lines: [], gap: 0 }],
    status: "drawing",
    message: { text: "" },
    revealed: false,
    helpUsed: false,
    mistakes: [],
    ink: [],
  };
  return { ...session, message: nextMessage(session) };
}

export const isGuided = (session: Session) => session.mode === "trace" || session.revealed;

export function addStroke(session: Session, drawn: Point[]): Session {
  if (session.status === "done" || drawn.length < 2 || pathLength(drawn) < SHORTEST_STROKE) return session;
  const { index, references } = session;
  const mode = isGuided(session) && index === 0 ? "trace" : session.mode;
  const found = session.anyOrder ? readAnyOrder(session, drawn, mode) : readInOrder(session, drawn, mode);

  if ("readings" in found) {
    const next: Session = {
      ...session,
      index: index + 1,
      status: index + 1 === references.length ? "done" : "drawing",
      revealed: false,
      readings: found.readings,
      left: references.map((_, i) => i).filter((i) => !found.readings[0].used.includes(i)),
      ink: [...session.ink, roundInk(resample(drawn))],
    };
    return { ...next, message: nextMessage(next) };
  }

  const mistakes = [...session.mistakes, { stroke: index, kind: found.verdict.kind }];
  const stuck = session.mode === "memory" && missesOf(mistakes, index) >= MISSES_BEFORE_HELP;
  const revealed = session.revealed || stuck;
  const guided = session.mode === "trace" || revealed;
  const next = session.left[0];
  return {
    ...session,
    status: "mistake",
    mistakes,
    revealed,
    helpUsed: session.helpUsed || stuck,
    message:
      session.anyOrder && !guided
        ? { title: "Not quite", text: "That line is not part of the letter as it stands. Try again, or tap Show me." }
        : mistakeMessage(found.verdict, references[next], next, guided),
  };
}

type Found = { readings: Reading[] } | { verdict: Exclude<Verdict, { kind: "ok" }> };

function readInOrder({ references, index, readings, ink, strictness }: Session, drawn: Point[], mode: TraceMode): Found {
  const verdict = judgeStroke({ ink: drawn, references, index, mode, accepted: ink, strictness });
  if (verdict.kind !== "ok") return { verdict };
  const [{ used, lines, gap }] = readings;
  return { readings: [{ used: [...used, index], lines: [...lines, drawn], gap }] };
}

/** Tries the line as every stroke not yet written, either way round. */
function readAnyOrder({ references, left, readings, strictness }: Session, drawn: Point[], mode: TraceMode): Found {
  const found: Reading[] = [];
  let miss: Extract<Found, { verdict: unknown }> | undefined;
  for (const { used, lines, gap } of readings) {
    references.forEach((reference, i) => {
      if (used.includes(i)) return;
      const input = { references: [...used.map((u) => references[u]), reference], index: used.length, mode, accepted: lines, strictness };
      let line = drawn;
      let verdict = judgeStroke({ ...input, ink: line });
      if (verdict.kind === "direction") {
        line = [...drawn].reverse();
        verdict = judgeStroke({ ...input, ink: line });
      }
      if (verdict.kind === "ok") found.push({ used: [...used, i], lines: [...lines, line], gap: gap + strokeGap({ ...input, ink: line }) });
      // The message speaks of the guided stroke.
      else if (i === left[0]) miss ??= { verdict };
    });
  }
  if (found.length) return { readings: found.sort((a, b) => a.gap - b.gap).slice(0, MOST_READINGS) };
  return miss ?? { verdict: { kind: "shape", detail: "form" } };
}

export function showStroke(session: Session): Session {
  if (session.status === "done") return session;
  return {
    ...session,
    status: "drawing",
    helpUsed: true,
    revealed: session.mode === "memory",
    message: { text: `Watch stroke ${session.left[0] + 1}, then draw it from the coral dot.` },
  };
}

export function toResult({ character, mode, status, helpUsed, mistakes, ink }: Session): TraceResult {
  const missedTwice = mistakes.some(({ stroke }) => missesOf(mistakes, stroke) > 1);
  const passed = status === "done" && (mode === "trace" || (!helpUsed && !missedTwice));
  return { character, mode, passed, helpUsed, mistakes, ink };
}

const missesOf = (mistakes: StrokeMistake[], stroke: number) => mistakes.filter((m) => m.stroke === stroke).length;

function nextMessage({ character, mode, romaji, references, index, status, mistakes, anyOrder }: Session): Message {
  const total = references.length;
  if (status === "done") {
    const written = `You wrote ${character}${romaji ? ` (${romaji})` : ""}.`;
    return { text: mistakes.length === 0 ? `${written} Every stroke ${anyOrder ? "is right" : "in order"}.` : written };
  }
  const step = `Stroke ${index + 1} of ${total}.`;
  if (mode === "memory") return { text: index === 0 ? `Write ${romaji ?? "it"} from memory. ${step}` : `Good. ${step}` };
  if (anyOrder) return { text: index === 0 ? `Draw the strokes in any order. ${step}` : `Good. Now stroke ${index + 1} of ${total}.` };
  return { text: index === 0 ? `Start at the coral dot. ${step}` : `Good. Now stroke ${index + 1} of ${total}.` };
}
