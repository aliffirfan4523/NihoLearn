import type { InferenceSession } from "onnxruntime-web/wasm";
import type { Point } from "@/lib/strokes/geometry";
import { renderStrokes, SIZE } from "./render";

export interface Guess {
  kana: string;
  /** 0 to 1. How sure the model is, which is not the same as being right. */
  chance: number;
}

export type Script = "hiragana" | "katakana";

export interface Recogniser {
  /** Best guess first. Name the script when it is known: へ and ヘ are the same drawing. */
  guess(strokes: Point[][], script?: Script): Promise<Guess[]>;
}

const scriptOf = (kana: string): Script => (kana < "ゟ" ? "hiragana" : "katakana");

export function rank(scores: ArrayLike<number>, labels: string[], script?: Script): Guess[] {
  const kept = labels.flatMap((kana, i) => (script && scriptOf(kana) !== script ? [] : [{ kana, score: scores[i] }]));
  const highest = Math.max(...kept.map(({ score }) => score));
  const total = kept.reduce((sum, { score }) => sum + Math.exp(score - highest), 0);
  return kept
    .map(({ kana, score }) => ({ kana, chance: Math.exp(score - highest) / total }))
    .sort((a, b) => b.chance - a.chance);
}

type Files = { model: string | Uint8Array; labels: string[] };

async function fetchFiles(): Promise<Files> {
  const response = await fetch("/models/kana.json");
  if (!response.ok) throw new Error("The kana list did not load");
  const { labels } = (await response.json()) as { labels: string[] };
  return { model: "/models/kana.onnx", labels };
}

/** Loads the model on this device. Drawings are never sent anywhere. Call it only where people draw: it is a big download. */
export async function loadRecogniser(files?: Files): Promise<Recogniser> {
  const [ort, { model, labels }] = await Promise.all([import("onnxruntime-web/wasm"), files ?? fetchFiles()]);
  // More threads need special page headers, and one is plenty for a model this small.
  ort.env.wasm.numThreads = 1;
  const session: InferenceSession = await ort.InferenceSession.create(model as string, { executionProviders: ["wasm"] });
  return {
    async guess(strokes, script) {
      if (!strokes.some((stroke) => stroke.length > 0)) return [];
      const pictures = new ort.Tensor("float32", renderStrokes(strokes), [1, 1, SIZE, SIZE]);
      const { scores } = await session.run({ pictures });
      return rank(scores.data as Float32Array, labels, script);
    },
  };
}
