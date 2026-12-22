/** x and y in KanjiVG's 109 x 109 box. */
export type Point = [x: number, y: number];

/** Every stroke is compared as this many evenly spaced points. */
export const SAMPLES = 24;
const STEPS_PER_CURVE = 16;

export const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export const pathLength = (points: Point[]) =>
  points.slice(1).reduce((sum, point, i) => sum + distance(point, points[i]), 0);

export const centroid = (points: Point[]): Point => [
  points.reduce((sum, [x]) => sum + x, 0) / points.length,
  points.reduce((sum, [, y]) => sum + y, 0) / points.length,
];

/** Follows an SVG path made of M, C, c, S and s, which is all KanjiVG uses here. */
export function pathToPoints(d: string): Point[] {
  const tokens = d.match(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)/g) ?? [];
  const points: Point[] = [];
  let command = "";
  let here: Point = [0, 0];
  let lastBend: Point | null = null;
  let i = 0;
  const take = (): Point => [Number(tokens[i++]), Number(tokens[i++])];
  while (i < tokens.length) {
    if (/[A-Za-z]/.test(tokens[i])) command = tokens[i++];
    if (command === "M") {
      here = take();
      points.push(here);
    } else if (/[CcSs]/.test(command)) {
      const origin: Point = /[cs]/.test(command) ? here : [0, 0];
      const next = (): Point => {
        const [x, y] = take();
        return [x + origin[0], y + origin[1]];
      };
      const mirrored: Point = lastBend ? [2 * here[0] - lastBend[0], 2 * here[1] - lastBend[1]] : here;
      const a = /[Ss]/.test(command) ? mirrored : next();
      const b = next();
      const end = next();
      for (let step = 1; step < STEPS_PER_CURVE; step++) {
        const t = step / STEPS_PER_CURVE;
        const u = 1 - t;
        const at = (axis: 0 | 1) =>
          u ** 3 * here[axis] + 3 * u * u * t * a[axis] + 3 * u * t * t * b[axis] + t ** 3 * end[axis];
        points.push([at(0), at(1)]);
      }
      points.push(end);
      here = end;
      lastBend = b;
    } else {
      throw new Error(`Unsupported path command ${command}`);
    }
  }
  return points;
}

/** Points at equal distances along the line, so writing speed doesn't matter. */
export function resample(points: Point[], count = SAMPLES): Point[] {
  const total = pathLength(points);
  if (total === 0) return Array.from({ length: count }, () => points[0]);
  const result: Point[] = [];
  let segment = 0;
  let before = 0;
  for (let n = 0; n < count; n++) {
    const target = (total * n) / (count - 1);
    while (
      segment < points.length - 2 &&
      before + distance(points[segment], points[segment + 1]) < target
    ) {
      before += distance(points[segment], points[segment + 1]);
      segment++;
    }
    const [from, to] = [points[segment], points[segment + 1]];
    const length = distance(from, to);
    const t = length === 0 ? 0 : Math.min(1, (target - before) / length);
    result.push([from[0] + t * (to[0] - from[0]), from[1] + t * (to[1] - from[1])]);
  }
  return result;
}
