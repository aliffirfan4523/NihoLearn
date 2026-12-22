import type { Point } from "./geometry";

/** Draws a stroke as an SVG path in the 109 x 109 box. */
export const inkToPath = (stroke: Point[]) =>
  stroke.length === 0 ? "" : `M${stroke.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}`;

const round = (value: number) => Math.round(value * 10) / 10;

export const roundInk = (stroke: Point[]) => stroke.map(([x, y]): Point => [round(x), round(y)]);
