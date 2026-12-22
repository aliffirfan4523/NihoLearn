import type { Point } from "./geometry";

const round = (value: number) => Math.round(value * 10) / 10;
const write = ([x, y]: Point) => `${round(x)} ${round(y)}`;

/** Draws a stroke as a smooth SVG path in the 109 x 109 box. */
export function inkToPath(stroke: Point[]): string {
  if (stroke.length === 0) return "";
  const curves = stroke.slice(1, -1).map((point, i) => {
    const next = stroke[i + 2];
    return `Q${write(point)} ${write([(point[0] + next[0]) / 2, (point[1] + next[1]) / 2])}`;
  });
  return `M${write(stroke[0])}${curves.join("")}L${write(stroke[stroke.length - 1])}`;
}

export const roundInk = (stroke: Point[]) => stroke.map(([x, y]): Point => [round(x), round(y)]);
