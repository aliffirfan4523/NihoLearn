// The radar in the corner and the full map, in the manner of a big open-world game: a flat dark map drawn from
// shapes, a route to the place you mark, and blips that stay on the edge of the radar when they are off it.
import { COAST } from "./japan";
import { isLandmark, kindOf, logo } from "./mapicons";
import { REGIONS, ZONES, regionAt } from "./zones";

export interface MapData {
  wide: number;
  high: number;
  grounds: { x: number; wide: number; img: HTMLCanvasElement }[];
  roads: [number, number, number, number][];
  buildings: { x: number; y: number; w: number; h: number }[];
  doors: { x: number; y: number; ja: string; title: string; room?: string }[];
  solid(x: number, y: number): boolean;
}
type Point = { x: number; y: number };
const ROUTE = "#F06CD0", CELL = 8;
/** How much country is drawn round each region, and the map's two ground colours. */
const ROUND = 340, SEA = [52, 86, 148], LAND = [72, 58, 104];
const rgb = ([r, g, b]: number[]) => `rgb(${r},${g},${b})`;
/** Where each region is on the map of Japan: longitude, latitude. */
const WHERE: Record<string, [number, number]> = { capital: [139.75, 35.68], snow: [141.35, 43.06], old: [135.75, 35.01], isles: [127.68, 26.21], lake: [137.9, 36.9] };
/** A flat projection true enough at Japan's latitude. */
const flat = (lon: number, lat: number) => ({ x: (lon - 134.5) * 0.81, y: 34.8 - lat });
const FONT = "'Zen Kaku Gothic New','Noto Sans JP',sans-serif";

export function createMap(data: MapData) {
  const { wide, high } = data;
  /* ── The town view: each region as a piece of country, with a coast, hills and roads leading away ── */
  // Each region's picture is drawn the first time it is looked at, at half size, with country around it.
  const drawn = new Map<number, HTMLCanvasElement>();
  function drawRegion(i: number) {
    const had = drawn.get(i);
    if (had) return had;
    const { x: left, wide: span, id } = REGIONS[i];
    const c = document.createElement("canvas");
    c.width = (span + 2 * ROUND) / 2;
    c.height = (high + 2 * ROUND) / 2;
    drawn.set(i, c);
    const g = c.getContext("2d")!;
    // The painted ground, shrunk, says where the water is.
    const inner = document.createElement("canvas");
    inner.width = span / 2;
    inner.height = high / 2;
    const ig = inner.getContext("2d", { willReadFrequently: true })!;
    ig.imageSmoothingEnabled = false;
    ig.drawImage(data.grounds.find((gr) => gr.x === left)!.img, 0, 0, inner.width, inner.height);
    const pixels = ig.getImageData(0, 0, inner.width, inner.height);
    const p = pixels.data;
    const wet = new Uint8Array(inner.width * inner.height);
    for (let at = 0; at < p.length; at += 4) {
      const water = p[at + 2] > p[at] * 1.5 && p[at + 2] > p[at + 1] + 20;
      wet[at / 4] = water ? 1 : 0;
      const [r, gr, b] = water ? SEA : LAND;
      p[at] = r; p[at + 1] = gr; p[at + 2] = b;
    }
    ig.putImageData(pixels, 0, 0);
    const water = (x: number, y: number) => wet[Math.min(inner.height - 1, Math.max(0, Math.round(y / 2))) * inner.width + Math.min(inner.width - 1, Math.max(0, Math.round(x / 2)))];

    let seed = 97 + i * 131;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // From here on, the region's own pixels: (0, 0) is its top left corner.
    g.fillStyle = rgb(SEA);
    g.fillRect(0, 0, c.width, c.height);
    g.setTransform(0.5, 0, 0, 0.5, ROUND / 2, ROUND / 2);
    // The coast: points round the region, pushed out into capes and bays. Where the edge is water, the sea comes in.
    const coast: Point[] = [];
    let reach = 150;
    const push = (x: number, y: number, nx: number, ny: number) => {
      reach = Math.min(ROUND - 40, Math.max(30, reach + (rand() - 0.5) * 120));
      const out = water(x - nx * 14, y - ny * 14) ? -30 : reach;
      coast.push({ x: x + nx * out, y: y + ny * out });
    };
    const corner = (x: number, y: number) => { if (!water(x > 0 ? x - 30 : 30, y > 0 ? y - 30 : 30)) coast.push({ x: x + (x > 0 ? 1 : -1) * 40 * (1 + rand()), y: y + (y > 0 ? 1 : -1) * 40 * (1 + rand()) }); };
    for (let x = 40; x < span; x += 90) push(x, 0, 0, -1);
    corner(span, 0);
    for (let y = 40; y < high; y += 90) push(span, y, 1, 0);
    corner(span, high);
    for (let x = span - 40; x > 0; x -= 90) push(x, high, 0, 1);
    corner(0, high);
    for (let y = high - 40; y > 0; y -= 90) push(0, y, -1, 0);
    corner(0, 0);
    const shore = new Path2D();
    const mid = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    const first = mid(coast[coast.length - 1], coast[0]);
    shore.moveTo(first.x, first.y);
    coast.forEach((pt, n) => { const to = mid(pt, coast[(n + 1) % coast.length]); shore.quadraticCurveTo(pt.x, pt.y, to.x, to.y); });
    shore.closePath();
    g.lineJoin = "round";
    g.strokeStyle = "#4470B8"; g.lineWidth = 56; g.stroke(shore);
    g.strokeStyle = "#D9C6A6"; g.lineWidth = 18; g.stroke(shore);
    g.fillStyle = rgb(LAND);
    g.fill(shore);
    // Islets off the coast, more of them among the southern islands.
    for (let n = id === "isles" ? 40 : 14, tries = 0; n > 0 && tries < 400; tries++) {
      const x = rand() * (span + 2 * ROUND) - ROUND, y = rand() * (high + 2 * ROUND) - ROUND;
      if (x > -40 && x < span + 40 && y > -40 && y < high + 40) continue;
      if (g.isPointInPath(shore, (x + ROUND) / 2, (y + ROUND) / 2)) continue;
      n--;
      g.beginPath(); g.ellipse(x, y, 14 + rand() * 30, 10 + rand() * 18, rand() * 3, 0, Math.PI * 2);
      g.strokeStyle = "#D9C6A6"; g.lineWidth = 10; g.stroke(); g.fillStyle = rgb(LAND); g.fill();
    }
    // The region itself. Its land is the same colour, so only its water and streets show.
    g.imageSmoothingEnabled = false;
    g.save();
    g.clip(shore);
    g.drawImage(inner, 0, 0, span, high);
    g.restore();
    // Open water inside the region runs on out to sea.
    for (let x = 0; x < inner.width; x++) if (wet[(inner.height - 2) * inner.width + x]) { g.fillStyle = rgb(SEA); g.fillRect(x * 2, high - 4, 3, ROUND); }
    // Hills in the country around.
    for (let n = 150, tries = 0; n > 0 && tries < 2000; tries++) {
      const x = rand() * (span + 2 * ROUND) - ROUND, y = rand() * (high + 2 * ROUND) - ROUND, size = 18 + rand() * 34;
      if (x > -size && x < span + size && y > -size && y < high + size) continue;
      if (!g.isPointInPath(shore, (x + ROUND) / 2, (y + ROUND) / 2)) continue;
      n--;
      g.fillStyle = id === "snow" ? "#8C7FB8" : id === "isles" ? "#6E5A86" : "#5C4880";
      g.beginPath(); g.moveTo(x - size, y + size * 0.5); g.quadraticCurveTo(x, y - size * 1.3, x + size, y + size * 0.5); g.fill();
      if (id === "snow" || size > 44) { g.fillStyle = "#E8E4F8"; g.beginPath(); g.moveTo(x - size * 0.3, y - size * 0.2); g.quadraticCurveTo(x, y - size * 0.85, x + size * 0.3, y - size * 0.2); g.fill(); }
    }
    // Country roads that wind on from the streets to the coast.
    g.lineCap = "round";
    const away = (x: number, y: number, dir: number) => {
      if (water(x - dir * 14, y)) return;
      g.beginPath(); g.moveTo(x, y);
      let at = x, up = y;
      for (let n = 0; n < 3; n++) {
        const next = at + dir * 90, sway = (rand() - 0.5) * 150;
        g.bezierCurveTo(at + dir * 45, up, next - dir * 45, up + sway, next, up + sway);
        at = next; up += sway;
      }
      g.strokeStyle = "#B7ABD1"; g.lineWidth = 18; g.save(); g.clip(shore); g.stroke(); g.restore();
    };
    for (const y of [247, 1008]) { away(0, y, -1); away(span, y, 1); }
    // The streets and roofs, with their corners rounded off.
    const block = (x: number, y: number, w: number, h: number, round: number) => { g.beginPath(); g.roundRect(x - left, y, w, h, round); g.fill(); };
    const mine = (x: number) => x >= left && x < left + span;
    // A street on the ground is straight; on the map it winds a little, as streets do.
    g.strokeStyle = "#B7ABD1";
    for (const [x, y, w, h] of data.roads) {
      if (!mine(x)) continue;
      const along = w >= h, length = along ? w : h;
      g.lineWidth = Math.min(w, h) * 0.8;
      g.beginPath();
      for (let at = 0; ; at += 24) {
        const d = Math.min(at, length), bend = Math.sin(((along ? x : y) + d) / 75 + (along ? y : x)) * 7;
        const px = x - left + (along ? d : w / 2 + bend), py = y + (along ? h / 2 + bend : d);
        if (at) g.lineTo(px, py);
        else g.moveTo(px, py);
        if (d === length) break;
      }
      g.stroke();
    }
    g.fillStyle = "#7D6AA6";
    for (const b of data.buildings) if (mine(b.x + b.w / 2)) block(b.x, b.y, b.w, b.h, 8);
    return c;
  }

  /* ── The route: the cheapest walk, which likes roads ── */
  const cols = Math.ceil(wide / CELL), rows = Math.ceil(high / CELL), size = cols * rows;
  // What a step into each cell costs (0: a wall), looked up only when a search first gets there.
  const UNKNOWN = 255;
  const cost = new Uint8Array(size).fill(UNKNOWN);
  const costOf = (cell: number) => {
    if (cost[cell] !== UNKNOWN) return cost[cell];
    const x = (cell % cols) * CELL + CELL / 2, y = Math.floor(cell / cols) * CELL + CELL / 2;
    return (cost[cell] = data.solid(x, y) ? 0 : data.roads.some(([rx, ry, w, h]) => x >= rx && x < rx + w && y >= ry && y < ry + h) ? 2 : 5);
  };
  const dist = new Int32Array(size), next = new Int32Array(size), seen = new Uint32Array(size), done = new Uint32Array(size);
  let search = 0;
  function findRoute(from: Point, to: Point): Point[] {
    const at = (pt: Point) => Math.min(rows - 1, Math.max(0, Math.floor(pt.y / CELL))) * cols + Math.min(cols - 1, Math.max(0, Math.floor(pt.x / CELL)));
    const start = at(to), goal = at(from);
    search++;
    // A*, from the mark back to Tama. No step costs less than 2, so twice the cells apart never guesses too high.
    const gx = goal % cols, gy = Math.floor(goal / cols);
    const guess = (cell: number) => 2 * (Math.abs((cell % cols) - gx) + Math.abs(Math.floor(cell / cols) - gy));
    // The guess changes by at most 2 a step and a step costs at most 5, so eight buckets in turn keep the order.
    const buckets: number[][] = [[], [], [], [], [], [], [], []];
    let f = guess(start), waiting = 1, found = false;
    buckets[f % 8].push(start);
    seen[start] = search; dist[start] = 0; next[start] = start;
    for (; waiting && !found; f++) {
      const now = buckets[f % 8];
      while (now.length) {
        const cell = now.pop()!;
        waiting--;
        if (done[cell] === search || dist[cell] + guess(cell) !== f) continue;
        done[cell] = search;
        if (cell === goal) { found = true; break; }
        const x = cell % cols;
        for (let k = 0; k < 4; k++) {
          const n = k === 0 ? (x > 0 ? cell - 1 : -1) : k === 1 ? (x < cols - 1 ? cell + 1 : -1) : k === 2 ? cell - cols : cell + cols;
          if (n < 0 || n >= size || done[n] === search) continue;
          const c = costOf(n);
          if (!c && n !== goal) continue;
          const d = dist[cell] + (c || 5);
          if (seen[n] === search && dist[n] <= d) continue;
          seen[n] = search; dist[n] = d; next[n] = cell;
          buckets[(d + guess(n)) % 8].push(n);
          waiting++;
        }
      }
    }
    if (!found) return [from, to];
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
    if (Math.hypot(me.x - from.x, me.y - from.y) < 6) return false;
    // While she keeps to the way, the part behind her is dropped; only straying off it needs a new search.
    let near = -1;
    for (let i = 0; i < Math.min(route.length, 12); i++) if (Math.hypot(me.x - route[i].x, me.y - route[i].y) < 14) near = i;
    if (near < 0) setMark(mark, me);
    else {
      from = { x: me.x, y: me.y };
      route = [from, ...route.slice(near + 1)];
    }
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
    const region = REGIONS[regionAt(me.x)];
    c.fillStyle = rgb(SEA);
    c.fillRect(0, 0, w, h);
    c.imageSmoothingEnabled = true;
    c.drawImage(drawRegion(regionAt(me.x)), sx(region.x - ROUND), sy(-ROUND), (region.wide + 2 * ROUND) * zoom, (high + 2 * ROUND) * zoom);
    if (route.length) {
      c.strokeStyle = ROUTE; c.lineWidth = dot * 1.1; c.lineJoin = c.lineCap = "round";
      c.beginPath();
      c.moveTo(sx(me.x), sy(me.y));
      for (const pt of route.slice(2)) c.lineTo(sx(pt.x), sy(pt.y));
      c.stroke();
    }
    // Each place wears the logo of its kind. From far off, landmarks stay large and the rest are small.
    const near = zoom > dot * 0.14;
    const places = data.doors.flatMap((d) => {
      const kind = regionAt(d.x) === regionAt(me.x) ? kindOf(d) : null;
      return kind ? [{ d, kind, size: isLandmark(kind) ? dot * 1.5 : near ? dot * 1.25 : dot * 0.8 }] : [];
    }).sort((a, b) => a.size - b.size);
    for (const { d, kind, size } of places) {
      const x = sx(d.x), y = sy(d.y - 8);
      if (x > -20 && x < w + 20 && y > -20 && y < h + 20) logo(c, kind, x, y, size);
    }
    if (names) {
      c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.strokeStyle = "#1B1230"; c.lineWidth = dot * 0.9;
      const write = (text: string, x: number, y: number, size: number, fill: string) => {
        c.font = `900 ${size}px ${FONT}`;
        c.strokeText(text, x, y);
        c.fillStyle = fill;
        c.fillText(text, x, y);
      };
      if (zoom > dot * 0.14) for (const d of data.doors) if (d.room && regionAt(d.x) === regionAt(me.x)) write(d.ja, sx(d.x), sy(d.y - 8) + dot * 2.6, dot * 1.9, "#fff");
      for (const z of ZONES) if (regionAt(z.box[0]) === regionAt(me.x)) write(z.name, sx((z.box[0] + z.box[2]) / 2), sy(z.box[1]) - dot, dot * 2.6, "#FFD98A");
    }
    if (mark) {
      // Off the radar, the mark waits on the edge nearest to it.
      const edge = dot * 2;
      blip(c, Math.min(w - edge, Math.max(edge, sx(mark.x))), Math.min(h - edge, Math.max(edge, sy(mark.y))), ROUTE, dot * 1.2);
    }
    arrow(c, sx(me.x), sy(me.y - 4), angle, dot * 1.8);
  }

  /* ── The country view: all of Japan, with the regions where they belong ── */
  const islands = new Path2D();
  for (const ring of COAST) {
    for (let n = 0; n < ring.length; n += 2) {
      const at = flat(ring[n], ring[n + 1]);
      if (n) islands.lineTo(at.x, at.y);
      else islands.moveTo(at.x, at.y);
    }
    islands.closePath();
  }
  /** `view` is the point of the map in the middle, in the map's own units, and screen pixels to one of them. */
  function country(c: CanvasRenderingContext2D, w: number, h: number, view: { x: number; y: number; k: number }, here: number, dot: number) {
    c.fillStyle = rgb(SEA);
    c.fillRect(0, 0, w, h);
    c.save();
    c.translate(w / 2, h / 2);
    c.scale(view.k, view.k);
    c.translate(-view.x, -view.y);
    c.lineJoin = "round";
    c.strokeStyle = "#4470B8"; c.lineWidth = (dot * 3) / view.k; c.stroke(islands);
    c.strokeStyle = "#D9C6A6"; c.lineWidth = (dot * 0.8) / view.k; c.stroke(islands);
    c.fillStyle = rgb(LAND); c.fill(islands);
    c.restore();
    const on = (id: string) => { const at = flat(...WHERE[id]); return { x: (at.x - view.x) * view.k + w / 2, y: (at.y - view.y) * view.k + h / 2 }; };
    // Flights go from where Tama is to everywhere else.
    const from = on(REGIONS[here].id);
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = dot / 3; c.setLineDash([dot, dot]);
    REGIONS.forEach((r, i) => {
      if (i === here) return;
      const to = on(r.id);
      c.beginPath(); c.moveTo(from.x, from.y); c.quadraticCurveTo((from.x + to.x) / 2 - (to.y - from.y) * 0.18, (from.y + to.y) / 2 + (to.x - from.x) * 0.18, to.x, to.y); c.stroke();
    });
    c.setLineDash([]);
    c.textAlign = "center"; c.textBaseline = "middle"; c.strokeStyle = "#1B1230"; c.lineWidth = dot * 0.9;
    REGIONS.forEach((r, i) => {
      const at = on(r.id);
      blip(c, at.x, at.y, i === here ? ROUTE : "#FFB938", dot * (i === here ? 1.7 : 1.3));
      // Three regions sit close together on the main island, so their names fan out.
      const up = r.id === "lake", x = at.x + dot * (r.id === "old" ? -6 : r.id === "capital" ? 6 : 0);
      for (const [text, size, dy, fill] of [[r.ja, dot * 2.6, up ? -6.6 : 3.6, "#fff"], [r.name, dot * 2, up ? -3.8 : 6.4, "#FFD98A"]] as const) {
        c.font = `900 ${size}px ${FONT}`;
        c.strokeText(text, x, at.y + dot * dy);
        c.fillStyle = fill;
        c.fillText(text, x, at.y + dot * dy);
      }
    });
  }
  /** The region whose pin is under this point of the screen, if any. */
  function pinAt(px: number, py: number, w: number, h: number, view: { x: number; y: number; k: number }) {
    return REGIONS.findIndex((r) => { const at = flat(...WHERE[r.id]); return Math.hypot((at.x - view.x) * view.k + w / 2 - px, (at.y - view.y) * view.k + h / 2 - py) < 30; });
  }

  return { paint, country, pinAt, setMark, follow, metres, get mark() { return mark; } };
}
export type TownMap = ReturnType<typeof createMap>;
