import { pathLength, resample, type Point } from "./geometry";
import { roundInk } from "./ink";
import { judgeStroke, referenceStrokes, type Strictness, type TraceMode } from "./judge";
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
  /** The stroke to draw next, from 0. */
  index: number;
  status: "drawing" | "mistake" | "done";
  message: Message;
  /** From memory only: the current stroke is being shown. */
  revealed: boolean;
  helpUsed: boolean;
  mistakes: StrokeMistake[];
  ink: Point[][];
};

const SHORTEST_STROKE = 4;
const MISSES_BEFORE_HELP = 3;

export const canTrace = (character: string) => Object.hasOwn(kanaPaths, character);

export function startSession(
  character: string,
  mode: TraceMode,
  romaji?: string,
  paths = canTrace(character) ? kanaPaths[character] : [],
  strictness?: Strictness
): Session {
  if (paths.length === 0) throw new Error(`No stroke data for "${character}"`);
  const session: Session = {
    character,
    mode,
    romaji,
    paths,
    references: referenceStrokes(character, paths),
    strictness,
    index: 0,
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
  const verdict = judgeStroke({
    ink: drawn,
    references,
    index,
    mode: isGuided(session) && index === 0 ? "trace" : session.mode,
    accepted: session.ink,
    strictness: session.strictness,
  });

  if (verdict.kind === "ok") {
    const next: Session = {
      ...session,
      index: index + 1,
      status: index + 1 === references.length ? "done" : "drawing",
      revealed: false,
      ink: [...session.ink, roundInk(resample(drawn))],
    };
    return { ...next, message: nextMessage(next) };
  }

  const mistakes = [...session.mistakes, { stroke: index, kind: verdict.kind }];
  const stuck = session.mode === "memory" && missesOf(mistakes, index) >= MISSES_BEFORE_HELP;
  const revealed = session.revealed || stuck;
  return {
    ...session,
    status: "mistake",
    mistakes,
    revealed,
    helpUsed: session.helpUsed || stuck,
    message: mistakeMessage(verdict, references[index], index, session.mode === "trace" || revealed),
  };
}

export function showStroke(session: Session): Session {
  if (session.status === "done") return session;
  return {
    ...session,
    status: "drawing",
    helpUsed: true,
    revealed: session.mode === "memory",
    message: { text: `Watch stroke ${session.index + 1}, then draw it from the coral dot.` },
  };
}

export function toResult({ character, mode, status, helpUsed, mistakes, ink }: Session): TraceResult {
  const missedTwice = mistakes.some(({ stroke }) => missesOf(mistakes, stroke) > 1);
  const passed = status === "done" && (mode === "trace" || (!helpUsed && !missedTwice));
  return { character, mode, passed, helpUsed, mistakes, ink };
}

const missesOf = (mistakes: StrokeMistake[], stroke: number) => mistakes.filter((m) => m.stroke === stroke).length;

function nextMessage({ character, mode, romaji, references, index, status, mistakes }: Session): Message {
  const total = references.length;
  if (status === "done") {
    const written = `You wrote ${character}${romaji ? ` (${romaji})` : ""}.`;
    return { text: mistakes.length === 0 ? `${written} Every stroke in order.` : written };
  }
  const step = `Stroke ${index + 1} of ${total}.`;
  if (mode === "memory") return { text: index === 0 ? `Write ${romaji ?? "it"} from memory. ${step}` : `Good. ${step}` };
  return { text: index === 0 ? `Start at the coral dot. ${step}` : `Good. Now stroke ${index + 1} of ${total}.` };
}
