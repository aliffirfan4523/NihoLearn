// Things that go by: cars in the city, bicycles and carts on the long roads, the train and boats.
// Nothing here is solid, and anything on a road waits for Tama and for people.
import { INK, seen, shade, stand, type Item, type Now, type TownWorld, type View } from "./kit";
import type { Water } from "./water";

export type Pass = "car" | "bell" | "train" | "horn";
type Ride = "car" | "taxi" | "van" | "bus" | "bicycle" | "rickshaw" | "sled";

function make(w: number, h: number, draw: (r: (x: number, y: number, w: number, h: number, c: string) => void) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  draw((x, y, rw, rh, colour) => { g.fillStyle = colour; g.fillRect(x, y, rw, rh); });
  return c;
}
type R = (x: number, y: number, w: number, h: number, c: string) => void;
const wheel = (r: R, x: number, y: number) => { r(x + 1, y, 4, 6, INK); r(x, y + 1, 6, 4, INK); r(x + 2, y + 2, 2, 2, "#B8ADB0"); };
const GLASS = "#BFE3F2", SKIN = "#FFD9BC";
// All facing right.
const car = (body: string, roof: string, sign?: string) => make(34, 20, (r) => {
  r(7, 3, 18, 8, INK); r(8, 4, 16, 7, roof); r(10, 5, 6, 5, GLASS); r(18, 5, 5, 5, GLASS);
  r(1, 9, 32, 8, INK); r(2, 10, 30, 6, body); r(2, 14, 30, 1, "rgba(42,28,24,.25)"); r(30, 11, 3, 2, "#FFF3A8"); r(1, 11, 2, 2, "#D63A4F");
  if (sign) { r(13, 0, 8, 4, INK); r(14, 1, 6, 2, sign); }
  wheel(r, 5, 14); wheel(r, 23, 14);
});
const van = () => make(36, 24, (r) => {
  r(1, 3, 34, 18, INK); r(2, 4, 24, 16, "#FFF3DC"); r(26, 4, 8, 16, "#4B8F5A"); r(27, 6, 6, 6, GLASS);
  r(5, 8, 16, 7, "#FF7F5C"); r(8, 10, 10, 3, "#FFF3DC"); r(33, 15, 2, 3, "#FFF3A8");
  wheel(r, 5, 18); wheel(r, 25, 18);
});
const bus = () => make(52, 28, (r) => {
  r(1, 2, 50, 23, INK); r(2, 3, 48, 21, "#4B8F5A"); r(2, 3, 48, 4, "#FFF3DC"); r(2, 17, 48, 3, "#FFB938");
  for (let x = 5; x < 38; x += 11) r(x, 8, 9, 8, GLASS);
  r(40, 8, 8, 14, GLASS); r(43, 8, 1, 14, INK); r(49, 19, 2, 3, "#FFF3A8");
  wheel(r, 8, 22); wheel(r, 37, 22);
});
const bicycle = (shirt: string, hair: string, turn: number) => make(24, 24, (r) => {
  for (const x of [1, 15]) { r(x + 2, 15, 4, 1, INK); r(x + 2, 22, 4, 1, INK); r(x, 17, 1, 4, INK); r(x + 7, 17, 1, 4, INK); r(x + 1, 16, 1, 1, INK); r(x + 6, 16, 1, 1, INK); r(x + 1, 21, 1, 1, INK); r(x + 6, 21, 1, 1, INK); r(x + 3, 18, 2, 2, "#8A7268"); }
  r(5, 18, 8, 1, "#D63A4F"); r(8, 14, 1, 5, "#D63A4F"); r(8, 14, 9, 1, "#D63A4F"); r(12, 15, 1, 4, "#D63A4F"); r(17, 13, 1, 6, "#D63A4F"); r(16, 12, 4, 1, INK); r(6, 13, 5, 1, INK);
  r(7, 7, 7, 7, shirt); r(13, 9, 5, 2, shirt); r(17, 10, 2, 2, SKIN);
  r(8, 1, 7, 7, SKIN); r(8, 0, 7, 3, hair); r(8, 1, 2, 5, hair); r(13, 4, 1, 1, INK);
  r(9 + turn, 13, 2, 5, "#2F4E9C"); r(9 + turn * 2, 18 - turn, 3, 2, INK);
});
const rickshaw = (turn: number) => make(40, 30, (r) => {
  r(1, 4, 18, 8, INK); r(2, 5, 16, 6, "#D63A4F"); r(1, 10, 4, 10, INK); r(3, 14, 15, 6, INK); r(4, 15, 13, 4, "#7A4B3A");
  r(8, 9, 6, 7, "#A98BEB"); r(8, 3, 6, 6, SKIN); r(8, 2, 6, 2, "#43332D");
  r(18, 18, 14, 1, "#7A4B3A");
  r(5, 18, 10, 1, INK); r(5, 28, 10, 1, INK); r(3, 20, 1, 7, INK); r(16, 20, 1, 7, INK); r(9, 20, 2, 7, "#8A7268"); r(5, 23, 10, 1, "#8A7268");
  r(30, 11, 7, 10, "#2F4E9C"); r(30, 4, 7, 7, SKIN); r(29, 3, 9, 3, "#FFE3B8"); r(35, 7, 1, 1, INK);
  r(31 - turn * 2, 21, 3, 8, INK); r(34 + turn * 2, 21, 3, 8, "#43332D");
});
const sled = (turn: number) => make(46, 22, (r) => {
  r(1, 17, 22, 2, INK); r(22, 14, 2, 3, INK); r(3, 14, 2, 3, "#7A4B3A"); r(16, 14, 2, 3, "#7A4B3A"); r(2, 12, 19, 3, "#C08A5A");
  r(6, 5, 7, 8, "#D63A4F"); r(6, 0, 7, 6, SKIN); r(5, 0, 9, 2, "#FFFFFF"); r(11, 2, 1, 1, INK);
  r(20, 12, 12, 1, "#7A4B3A");
  r(31, 10, 10, 7, INK); r(32, 11, 8, 5, "#C9C4DA"); r(39, 6, 6, 7, INK); r(40, 7, 4, 5, "#FFFFFF"); r(43, 9, 1, 1, INK); r(39, 4, 2, 3, INK); r(29, 8, 3, 4, "#C9C4DA");
  r(32 + turn * 2, 17, 2, 4, INK); r(38 - turn * 2, 17, 2, 4, INK);
});

const RIDES: Record<Ride, HTMLCanvasElement[]> = {
  car: [car("#4F7BD9", "#7FA3F0"), car("#FF7F5C", "#FFA183"), car("#FFF3DC", "#FFFFFF"), car("#A98BEB", "#C9B6EF")],
  taxi: [car("#FFB938", "#FFD98A", "#FFFFFF"), car("#2F7A55", "#4B8F5A", "#FFB938")],
  van: [van()],
  bus: [bus()],
  bicycle: [0, 1].map((t) => bicycle("#FF7F5C", "#43332D", t)).concat([0, 1].map((t) => bicycle("#4F7BD9", "#7A4B3A", t))),
  rickshaw: [rickshaw(0), rickshaw(1)],
  sled: [sled(0), sled(1)],
};

/** A stretch of road: from, to, where the wheels touch, which way, and what uses it. */
const LANES: { x0: number; x1: number; y: number; dir: 1 | -1; speed: number; rides: Ride[]; every: number }[] = [
  ...[630, 810].flatMap((y, i) => [
    { x0: 1215, x1: 1995, y: y + 17, dir: -1 as const, speed: 52, rides: (i ? ["car", "van", "car", "taxi"] : ["car", "taxi", "bus", "car"]) as Ride[], every: 300 },
    { x0: 1215, x1: 1995, y: y + 35, dir: 1 as const, speed: 46, rides: (i ? ["bus", "car", "taxi"] : ["van", "car", "car"]) as Ride[], every: 340 },
  ]),
  { x0: 0, x1: 1200, y: 1020, dir: 1, speed: 34, rides: ["bicycle"], every: 520 },
  { x0: 2010, x1: 3790, y: 1004, dir: -1, speed: 34, rides: ["bicycle"], every: 560 },
  { x0: 940, x1: 1980, y: 255, dir: 1, speed: 30, rides: ["bicycle"], every: 620 },
  { x0: 3810, x1: 4990, y: 1012, dir: 1, speed: 30, rides: ["sled"], every: 600 },
  { x0: 5010, x1: 6190, y: 1012, dir: -1, speed: 24, rides: ["rickshaw"], every: 420 },
  { x0: 5010, x1: 6190, y: 254, dir: 1, speed: 22, rides: ["rickshaw"], every: 600 },
  { x0: 6210, x1: 7390, y: 1012, dir: 1, speed: 30, rides: ["bicycle"], every: 560 },
];

interface Going { lane: (typeof LANES)[number]; x: number; img: number; kind: Ride; stopped: number; heard: boolean }

const boatArt = (hull: string, sailed: boolean) => make(40, 34, (r) => {
  if (sailed) { r(19, 2, 2, 24, INK); for (let y = 0; y < 18; y++) r(21, 4 + y, Math.ceil(y * 0.8), 1, y % 6 < 3 ? "#FFFFFF" : "#FFC2CF"); }
  else { r(10, 14, 16, 12, INK); r(11, 15, 14, 11, "#FFF3DC"); r(14, 17, 4, 5, GLASS); r(19, 17, 4, 5, GLASS); r(27, 8, 2, 18, INK); r(29, 8, 7, 5, "#D63A4F"); }
  r(2, 25, 36, 2, INK); r(3, 27, 34, 3, hull); r(6, 30, 28, 2, hull); r(8, 32, 24, 1, INK); r(3, 27, 34, 1, "#FFF3DC");
});
/** Stretches of open water: from, to, the water line, how fast. */
const SAILS: [number, number, number, number, HTMLCanvasElement][] = [
  [40, 1470, 1244, 11, boatArt("#4F7BD9", false)], [300, 1470, 1300, 8, boatArt("#D9553A", true)], [1640, 1960, 1256, 9, boatArt("#A98BEB", true)],
  [3220, 3770, 1288, 7, boatArt("#D9553A", false)], [6230, 7370, 1282, 10, boatArt("#4F7BD9", true)],
];

const carriage = (front: boolean) => make(64, 24, (r) => {
  r(1, 1, 62, 20, INK); r(2, 2, 60, 18, "#FFF3DC"); r(2, 2, 60, 3, "#B8ADB0"); r(2, 14, 60, 4, "#4B8F5A");
  for (let x = 6; x < 52; x += 12) { r(x, 6, 9, 7, INK); r(x + 1, 7, 7, 5, GLASS); r(x + 3, 9, 3, 3, "#7657B8"); }
  if (front) { r(52, 6, 9, 9, GLASS); r(60, 15, 2, 3, "#FFF3A8"); }
  for (const x of [6, 14, 44, 52]) wheel(r, x, 18);
});
const TRAIN = [carriage(false), carriage(false), carriage(true)];
/** The track behind the station square, and one visit: in, wait, out, and nothing for a while. */
const RAIL = { x0: 826, x1: 1112, y: 521 }, LONG = 3 * 66, CYCLE = 34, IN = 6, WAIT = 7, OUT = 6;

export function createTraffic(world: TownWorld, water: Water, pass: (kind: Pass, x: number, y: number) => void) {
  const going: Going[] = [];
  for (const lane of LANES) {
    const many = Math.max(1, Math.round((lane.x1 - lane.x0) / lane.every));
    for (let i = 0; i < many; i++) {
      const kind = lane.rides[i % lane.rides.length];
      going.push({ lane, x: lane.x0 + ((i + 0.3) * (lane.x1 - lane.x0)) / many, img: (going.length * 3) % RIDES[kind].length, kind, stopped: 0, heard: false });
    }
  }
  let trainWas = "";
  let trainX = RAIL.x0 - LONG;

  /** Someone on the road just ahead. */
  function inTheWay(v: Going) {
    const half = RIDES[v.kind][0].width / 2;
    const ahead = (p: { x: number; y: number }) => {
      const d = (p.x - v.x) * v.lane.dir;
      return d > 0 && d < half + 16 && p.y > v.lane.y - 14 && p.y < v.lane.y + 8;
    };
    return ahead(world.me) || world.people.some(ahead)
      || going.some((o) => o !== v && o.lane === v.lane && (o.x - v.x) * v.lane.dir > 0 && (o.x - v.x) * v.lane.dir < half + RIDES[o.kind][0].width / 2 + 10);
  }

  function update({ t, dt, still, time }: Now) {
    if (still) return;
    for (const v of going) {
      const { x0, x1, dir, speed } = v.lane;
      if (inTheWay(v)) { v.stopped += dt; continue; }
      // Gentle away from a stop.
      v.stopped = Math.max(0, Math.min(1, v.stopped) - dt * 2);
      v.x += dir * speed * (1 - v.stopped * 0.7) * (time === 2 ? 0.8 : 1) * dt;
      if (v.x > x1) { v.x = x0; v.heard = false; }
      if (v.x < x0) { v.x = x1; v.heard = false; }
      if (!v.heard && Math.abs(v.x - world.me.x) < 70 && Math.abs(v.lane.y - world.me.y) < 60) {
        v.heard = true;
        pass(v.kind === "bicycle" || v.kind === "rickshaw" || v.kind === "sled" ? "bell" : "car", v.x, v.lane.y);
      }
    }
    const at = t % CYCLE, stopAt = (RAIL.x0 + RAIL.x1) / 2 - LONG / 2;
    const ease = (k: number) => k * k * (3 - 2 * k);
    const now = at < IN ? "in" : at < IN + WAIT ? "wait" : at < IN + WAIT + OUT ? "out" : "gone";
    trainX = now === "in" ? RAIL.x0 - LONG + (stopAt - RAIL.x0 + LONG) * (1 - (1 - at / IN) ** 2)
      : now === "wait" ? stopAt : now === "out" ? stopAt + (RAIL.x1 - stopAt) * ease((at - IN - WAIT) / OUT) ** 1 : RAIL.x0 - LONG;
    if (now !== trainWas) {
      if (now === "in") pass("train", 970, RAIL.y);
      if (now === "out") pass("horn", 970, RAIL.y);
      trainWas = now;
    }
  }

  function items(g: CanvasRenderingContext2D, list: Item[], view: View, { t, still, time }: Now) {
    // With Movement off the roads are left empty, and the train waits at the platform.
    if (!still) for (const v of going) {
      if (!seen(view, v.x, v.lane.y, 40)) continue;
      const frames = RIDES[v.kind];
      const turns = v.kind === "bicycle" || v.kind === "rickshaw" || v.kind === "sled";
      const img = frames[turns ? (v.kind === "bicycle" ? (v.img & 2) : 0) + (v.stopped ? 0 : Math.floor(t * 6) % 2) : v.img];
      list.push({ base: v.lane.y, draw: () => {
        const edge = Math.min(v.x - v.lane.x0, v.lane.x1 - v.x);
        g.globalAlpha = Math.max(0, Math.min(1, edge / 30));
        shade(g, v.x, v.lane.y - 1, img.width * 0.45, 3);
        stand(g, img, v.x, v.lane.y, v.lane.dir < 0);
        if (time === 2 && !turns) { g.fillStyle = "rgba(255,240,170,.28)"; g.fillRect(Math.round(v.x + (v.lane.dir > 0 ? img.width / 2 - 2 : -img.width / 2 - 14)), v.lane.y - 10, 16, 6); }
        g.globalAlpha = 1;
      } });
    }
    const x = still ? (RAIL.x0 + RAIL.x1) / 2 - LONG / 2 : trainX;
    if (seen(view, 970, RAIL.y, 200) && x + LONG > RAIL.x0 && x < RAIL.x1) list.push({ base: RAIL.y, draw: () => {
      g.save();
      g.beginPath(); g.rect(RAIL.x0, RAIL.y - 30, RAIL.x1 - RAIL.x0, 34); g.clip();
      TRAIN.forEach((c, i) => g.drawImage(c, Math.round(x + i * 66), RAIL.y - 24));
      g.restore();
    } });
    for (const [x0, x1, y, speed, img] of SAILS) {
      const span = x1 - x0, round = still ? span * 0.4 : (t * speed + x0) % (span * 2);
      const at = x0 + (round < span ? round : span * 2 - round), back = round >= span;
      // Passing under the pier or a bridge, it is out of sight.
      if (!seen(view, at, y, 40) || !water.at(at - 18, y - 2) || !water.at(at + 18, y - 2)) continue;
      const bob = still ? 0 : Math.round(Math.sin(t * 2 + y));
      list.push({ base: y, draw: () => {
        g.fillStyle = "rgba(255,255,255,.6)";
        for (let i = 1; i <= 3 && !still; i++) g.fillRect(Math.round(at + (back ? 16 : -20) + (back ? 1 : -1) * i * 7), y - 2 + (i % 2), 4, 1);
        stand(g, img, at, y + bob, back);
      } });
    }
  }
  return { update, items, going };
}
