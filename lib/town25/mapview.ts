// The radar in the corner and the full map, in the manner of a big open-world game: a flat dark map drawn from
// shapes, a route to the place you mark, and blips that stay on the edge of the radar when they are off it.
import { REGIONS, ZONES, regionAt } from "./zones";

export interface MapData {
  wide: number;
  high: number;
  grounds: { x: number; wide: number; img: HTMLCanvasElement }[];
  roads: [number, number, number, number][];
  buildings: { x: number; y: number; w: number; h: number }[];
  doors: { x: number; y: number; ja: string; room?: string }[];
  solid(x: number, y: number): boolean;
}
type Point = { x: number; y: number };
const ROUTE = "#F06CD0", CELL = 8;
const FONT = "'Zen Kaku Gothic New','Noto Sans JP',sans-serif";

export function createMap(data: MapData) {
  const { wide, high } = data;
  // The flat picture, at half size: water is found by its colour in the ground painting, the rest is drawn.
  const base = document.createElement("canvas");
  base.width = wide / 2;
  base.height = high / 2;
  const g = base.getContext("2d", { willReadFrequently: true })!;
  g.imageSmoothingEnabled = false;
  // Each region's part is drawn the first time it is looked at.
  const drawn = new Set<number>();
  function drawRegion(i: number) {
    if (drawn.has(i)) return;
    drawn.add(i);
    const { x: left, wide: span } = REGIONS[i];
    const ground = data.grounds.find((gr) => gr.x === left)!.img;
    g.drawImage(ground, left / 2, 0, span / 2, base.height);
    const pixels = g.getImageData(left / 2, 0, span / 2, base.height);
    const p = pixels.data;
    for (let i = 0; i < p.length; i += 4) {
      const water = p[i + 2] > p[i] * 1.5 && p[i + 2] > p[i + 1] + 20;
      const [r, gr, b] = water ? [52, 86, 148] : [58, 46, 84];
      p[i] = r; p[i + 1] = gr; p[i + 2] = b;
    }
    g.putImageData(pixels, left / 2, 0);
    const mine = (x: number) => x >= left && x < left + span;
    g.fillStyle = "#B7ABD1";
    for (const [x, y, w, h] of data.roads) if (mine(x)) g.fillRect(x / 2, y / 2, w / 2, h / 2);
    g.fillStyle = "#7D6AA6";
    for (const b of data.buildings) if (mine(b.x + b.w / 2)) g.fillRect(b.x / 2, b.y / 2, b.w / 2, b.h / 2);
  }

  /* ── The route: the cheapest walk, which likes roads ── */
  const cols = Math.ceil(wide / CELL), rows = Math.ceil(high / CELL);
  let cost: Uint8Array | null = null;
  const costs = () => {
    if (cost) return cost;
    cost = new Uint8Array(cols * rows);
    for (let cy = 0; cy < rows; cy++) for (let cx = 0; cx < cols; cx++) {
      const x = cx * CELL + CELL / 2, y = cy * CELL + CELL / 2;
      if (!data.solid(x, y)) cost[cy * cols + cx] = data.roads.some(([rx, ry, w, h]) => x >= rx && x < rx + w && y >= ry && y < ry + h) ? 2 : 5;
    }
    return cost;
  };
  function findRoute(from: Point, to: Point): Point[] {
    const c = costs();
    const at = (pt: Point) => Math.min(rows - 1, Math.max(0, Math.floor(pt.y / CELL))) * cols + Math.min(cols - 1, Math.max(0, Math.floor(pt.x / CELL)));
    const start = at(to), goal = at(from);
    const dist = new Int32Array(cols * rows).fill(-1), next = new Int32Array(cols * rows);
    // Steps cost at most 5, so six buckets taken in turn keep them in order.
    const buckets: [number, number][][] = [[[start, start]], [], [], [], [], []];
    let waiting = 1;
    for (let d = 0; waiting && dist[goal] < 0; d++) {
      const now = buckets[d % 6];
      while (now.length) {
        const [cell, came] = now.pop()!;
        waiting--;
        if (dist[cell] >= 0) continue;
        dist[cell] = d;
        next[cell] = came;
        const x = cell % cols;
        for (const n of [x > 0 ? cell - 1 : -1, x < cols - 1 ? cell + 1 : -1, cell - cols, cell + cols]) {
          if (n < 0 || n >= cols * rows || dist[n] >= 0 || (!c[n] && n !== goal)) continue;
          buckets[(d + (c[n] || 5)) % 6].push([n, cell]);
          waiting++;
        }
      }
    }
    if (dist[goal] < 0) return [from, to];
    const way: Point[] = [from];
    for (let cell = goal; cell !== start; cell = next[cell]) way.push({ x: (cell % cols) * CELL + CELL / 2, y: Math.floor(cell / cols) * CELL + CELL / 2 });
    way.push(to);
    return way;
  }

  let mark: Point | null = null;
  let route: Point[] = [];
  let from: Point = { x: 0, y: 0 };
  function setMark(to: Point | null, me: Point) {
    mark = to;
    from = { x: me.x, y: me.y };
    route = to ? findRoute(from, to) : [];
  }
  /** Keeps the route under Tama's feet. True on arriving. */
  function follow(me: Point) {
    if (!mark) return false;
    // Flown away: the mark was for the other region.
    if (regionAt(mark.x) !== regionAt(me.x)) return setMark(null, me), false;
    if (Math.hypot(me.x - mark.x, me.y - mark.y) < 20) return setMark(null, me), true;
    if (Math.hypot(me.x - from.x, me.y - from.y) > 24) setMark(mark, me);
    return false;
  }
  /** How far there is still to walk, in metres (16 pixels to the metre). */
  const metres = (me: Point) => Math.round(route.reduce((sum, pt, i) => sum + Math.hypot(pt.x - (i > 1 ? route[i - 1] : me).x, pt.y - (i > 1 ? route[i - 1] : me).y) * (i ? 1 : 0), 0) / 16);

  function blip(c: CanvasRenderingContext2D, x: number, y: number, fill: string, r: number) {
    c.fillStyle = "#1B1230";
    c.beginPath(); c.arc(x, y, r + 1.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = fill;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  }
  function arrow(c: CanvasRenderingContext2D, x: number, y: number, angle: number, size: number) {
    c.save();
    c.translate(x, y);
    blip(c, 0, 0, "#1B1230", size);
    c.rotate(angle);
    c.fillStyle = "#fff";
    c.beginPath(); c.moveTo(size * 0.95, 0); c.lineTo(-size * 0.6, size * 0.7); c.lineTo(-size * 0.2, 0); c.lineTo(-size * 0.6, -size * 0.7); c.fill();
    c.restore();
  }
  /** Draws the map so that world point (cx, cy) is in the middle, `zoom` screen pixels to a world pixel. */
  function paint(c: CanvasRenderingContext2D, w: number, h: number, cx: number, cy: number, zoom: number, me: Point, angle: number, dot: number, names: boolean) {
    const sx = (x: number) => (x - cx) * zoom + w / 2, sy = (y: number) => (y - cy) * zoom + h / 2;
    drawRegion(regionAt(me.x));
    c.fillStyle = "#231A3C";
    c.fillRect(0, 0, w, h);
    c.imageSmoothingEnabled = false;
    c.drawImage(base, sx(0), sy(0), wide * zoom, high * zoom);
    if (names) {
      c.strokeStyle = "rgba(255,255,255,.3)"; c.lineWidth = dot / 3; c.setLineDash([dot * 2, dot * 2]);
      for (const z of ZONES) c.strokeRect(sx(z.box[0]), sy(z.box[1]), (z.box[2] - z.box[0]) * zoom, (z.box[3] - z.box[1]) * zoom);
      c.setLineDash([]);
    }
    // Only the region Tama is in.
    const region = REGIONS[regionAt(me.x)];
    c.fillStyle = "#1B1230";
    if (sx(region.x) > 0) c.fillRect(0, 0, sx(region.x), h);
    if (sx(region.x + region.wide) < w) c.fillRect(sx(region.x + region.wide), 0, w - sx(region.x + region.wide), h);
    if (route.length) {
      c.strokeStyle = ROUTE; c.lineWidth = dot * 1.1; c.lineJoin = c.lineCap = "round";
      c.beginPath();
      c.moveTo(sx(me.x), sy(me.y));
      for (const pt of route.slice(2)) c.lineTo(sx(pt.x), sy(pt.y));
      c.stroke();
    }
    for (const d of data.doors) {
      if (!d.room) continue;
      const x = sx(d.x), y = sy(d.y - 8);
      if (x < -20 || x > w + 20 || y < -20 || y > h + 20) continue;
      const train = d.room.startsWith("station");
      blip(c, x, y, train ? "#6FA8FF" : "#FFB938", train ? dot : dot * 0.65);
    }
    if (names) {
      c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.strokeStyle = "#1B1230"; c.lineWidth = dot * 0.9;
      const write = (text: string, x: number, y: number, size: number, fill: string) => {
        c.font = `900 ${size}px ${FONT}`;
        c.strokeText(text, x, y);
        c.fillStyle = fill;
        c.fillText(text, x, y);
      };
      if (zoom > dot * 0.14) for (const d of data.doors) if (d.room) write(d.ja, sx(d.x), sy(d.y - 8) + dot * 2.2, dot * 2, "#fff");
      for (const z of ZONES) write(z.name, sx((z.box[0] + z.box[2]) / 2), sy(z.box[1]) + dot * 3, dot * 2.6, "#FFD98A");
    }
    if (mark) {
      // Off the radar, the mark waits on the edge nearest to it.
      const edge = dot * 2;
      blip(c, Math.min(w - edge, Math.max(edge, sx(mark.x))), Math.min(h - edge, Math.max(edge, sy(mark.y))), ROUTE, dot * 1.2);
    }
    arrow(c, sx(me.x), sy(me.y - 4), angle, dot * 1.8);
  }

  return { paint, setMark, follow, metres, get mark() { return mark; } };
}
export type TownMap = ReturnType<typeof createMap>;
