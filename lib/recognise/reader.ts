import type { InferenceSession } from "onnxruntime-web/wasm";
import type { Point } from "@/lib/strokes/geometry";
import { renderStrokes, SIZE } from "./render";

export interface Guess {
  character: string;
  /** 0 to 1. How sure the model is, which is not the same as being right. */
  chance: number;
}

export type Script = "hiragana" | "katakana";

export interface Recogniser {
  /** Best guess first. Name the script when it is known: へ and ヘ are the same drawing. */
  guess(strokes: Point[][], script?: Script): Promise<Guess[]>;
}

/** Raise this when a file in public/models changes: devices keep the old ones for a year. */
const VERSION = 1;
/** Kanji have many more strokes, so their model looks at a larger picture. */
const SIZES = { kana: SIZE, kanji: 64 };
type Model = keyof typeof SIZES;

const scriptOf = (kana: string): Script => (kana < "ゟ" ? "hiragana" : "katakana");

export function rank(scores: ArrayLike<number>, labels: string[], script?: Script): Guess[] {
  const kept = labels.flatMap((character, i) => (script && scriptOf(character) !== script ? [] : [{ character, score: scores[i] }]));
  const highest = Math.max(...kept.map(({ score }) => score));
  const total = kept.reduce((sum, { score }) => sum + Math.exp(score - highest), 0);
  return kept
    .map(({ character, score }) => ({ character, chance: Math.exp(score - highest) / total }))
    .sort((a, b) => b.chance - a.chance);
}

/** From this chance up, a guess of either model is worth showing early. */
const LIKELY = 0.1;
/** Places kept for the less sure model, in case the other one is wrong. */
const KEPT = 2;

/**
 * The best `count` of two models' lists. Each model is sure of its own script and unsure of the
 * other, so the likely ones go by chance. Then come the surer model's next guesses, which look alike.
 */
export function merge(a: Guess[], b: Guess[], count: number): Guess[] {
  if (a.length === 0 || b.length === 0) return [...a, ...b].slice(0, count);
  const [sure, other] = a[0].chance >= b[0].chance ? [a, b] : [b, a];
  const unlikely = ({ chance }: Guess) => chance < LIKELY;
  const likely = [...a, ...b].filter((guess) => !unlikely(guess)).sort((x, y) => y.chance - x.chance);
  const kept = other.filter(unlikely).slice(0, KEPT);
  return [...[...likely, ...sure.filter(unlikely)].slice(0, count - kept.length), ...kept];
}

type Files = { model: string | Uint8Array; labels: string[] };

async function fetchFiles(name: Model): Promise<Files> {
  const response = await fetch(`/models/${name}.json?v=${VERSION}`);
  if (!response.ok) throw new Error(`The ${name} list did not load`);
  const { labels } = (await response.json()) as { labels: string[] };
  return { model: `/models/${name}.onnx?v=${VERSION}`, labels };
}

/** Loads a model on this device. Drawings are never sent anywhere. Call it only where people draw: it is a big download. */
export async function loadRecogniser(files?: Files, name: Model = "kana"): Promise<Recogniser> {
  const [ort, { model, labels }] = await Promise.all([import("onnxruntime-web/wasm"), files ?? fetchFiles(name)]);
  // More threads need special page headers, and one is plenty for models this small.
  ort.env.wasm.numThreads = 1;
  const session: InferenceSession = await ort.InferenceSession.create(model as string, { executionProviders: ["wasm"] });
  const size = SIZES[name];
  return {
    async guess(strokes, script) {
      if (!strokes.some((stroke) => stroke.length > 0)) return [];
      const pictures = new ort.Tensor("float32", renderStrokes(strokes, size), [1, 1, size, size]);
      const { scores } = await session.run({ pictures });
      return rank(scores.data as Float32Array, labels, script);
    },
  };
}

/** Reads any kana or kanji, without being told which it is, and gives the best `count`. */
export async function loadAnyRecogniser(count: number): Promise<Recogniser> {
  // One after the other: both start the same runtime.
  const kana = await loadRecogniser(undefined, "kana");
  const kanji = await loadRecogniser(undefined, "kanji");
  return { guess: async (strokes) => merge(await kana.guess(strokes), await kanji.guess(strokes), count) };
}
