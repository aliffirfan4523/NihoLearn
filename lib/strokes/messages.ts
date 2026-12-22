import { distance, pathLength, type Point } from "./geometry";
import type { Verdict } from "./judge";

export type Message = { title?: string; text: string };

type Mistake = Exclude<Verdict, { kind: "ok" }>;

/** `guided` is true when the pale line and the coral dot are on screen. */
export function mistakeMessage(mistake: Mistake, reference: Point[], index: number, guided: boolean): Message {
  const number = index + 1;
  switch (mistake.kind) {
    case "order":
      return {
        title: "Not that stroke yet",
        text: guided
          ? `You drew stroke ${mistake.drawn + 1}. Stroke ${number} comes first, from the coral dot.`
          : `You drew stroke ${mistake.drawn + 1}. Write stroke ${number} first.`,
      };
    case "direction":
      return {
        title: "Right line, wrong way",
        text: guided ? `Start at the coral dot. ${directionHint(reference)}` : directionHint(reference),
      };
    case "shape":
      return shapeMessage(mistake.detail, number, guided);
  }
}

function shapeMessage(detail: "short" | "long" | "place" | "form", number: number, guided: boolean): Message {
  switch (detail) {
    case "short":
      return {
        title: "Too short",
        text: guided ? "Keep going to the end of the pale line." : `Stroke ${number} carries on further than that.`,
      };
    case "long":
      return {
        title: "Too long",
        text: guided ? "Lift where the pale line ends." : `Stroke ${number} ends sooner than that.`,
      };
    case "place":
      return {
        title: "Right shape, wrong place",
        text: guided ? "Start at the coral dot." : `Stroke ${number} sits somewhere else in the letter.`,
      };
    case "form":
      return {
        title: "Not quite the right shape",
        text: guided ? "Follow the pale line from the coral dot." : `Try stroke ${number} again, or tap Show me.`,
      };
  }
}

/** Says which way a stroke goes, in words a beginner can act on. */
export function directionHint(reference: Point[]): string {
  const start = reference[0];
  const end = reference[reference.length - 1];
  if (distance(start, end) < 0.6 * pathLength(reference)) {
    return `It starts at the ${placeName(start, reference)}.`;
  }
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? "It goes from left to right." : "It goes from right to left.";
  return dy > 0 ? "It goes from the top down." : "It goes from the bottom up.";
}

function placeName([x, y]: Point, reference: Point[]): string {
  const third = (value: number, values: number[], names: [string, string, string]) => {
    const low = Math.min(...values);
    const part = (value - low) / (Math.max(...values) - low || 1);
    return names[part < 1 / 3 ? 0 : part < 2 / 3 ? 1 : 2];
  };
  const row = third(y, reference.map((p) => p[1]), ["top", "", "bottom"]);
  const column = third(x, reference.map((p) => p[0]), ["left", "", "right"]);
  return [row, column].filter(Boolean).join(" ") || "middle";
}
