// People's days: each goes to a few places near home, does something there, and comes back.
// They stop when Tama comes near or points at them, and never stray far, so they stay easy to find.
import { INK, pix, shade, type Now, type TownWorld, type Walker } from "./kit";

const SPEED = 14;
/** How far from home someone goes. */
const REACH = 46;
/** Tama this near, and they wait for her. */
const NEAR = 30;

type Deed = "sweep" | "water" | "sing" | "read" | "tea" | "think" | "wave";
const DEEDS: Record<string, Deed[]> = {
  granny: ["water", "tea"], florist: ["water", "water", "sweep"], monk: ["sweep", "sweep", "think"], singer: ["sing"], chef: ["tea", "think"],
  painter: ["think", "read"], tourist: ["read", "wave"], postman: ["read", "wave"], samurai: ["think", "tea"],
};
const ANY: Deed[] = ["think", "wave", "read", "sweep", "tea", "sing"];

const ICONS: Record<Deed, HTMLCanvasElement> = {
  sweep: pix(["......bb", ".....bb.", "....bb..", "...bb...", "..yyy...", ".yyyyy..", "yyyyyy..", "y.y.y..."], { b: "#7A4B3A", y: "#C97F1E" }),
  water: pix(["........", "..bbbb..", "bbbbbbb.", ".bbbbb.b", ".bbbbbb.", ".bbbbb..", "w.......", "..w....."], { b: "#4F7BD9", w: "#4F7BD9" }),
  sing: pix(["....aaaa", "....a..a", "....a..a", "....a..a", "....a.aa", "..aaa.aa", ".aaaa...", "..aa...."], { a: "#D9553A" }),
  read: pix(["........", "aaa..aaa", "awwaawwa", "awkwwkwa", "awwwwwwa", "awkwwkwa", "aaaaaaaa", "........"], { a: "#7657B8", w: "#FFFFFF", k: "#7657B8" }),
  tea: pix(["..s..s..", ".s..s...", "........", "gggggg..", "gwwwwggg", "gggggg.g", ".ggggggg", ".gggg..."], { s: "#8A7268", g: "#4B8F5A", w: "#CFE8B0" }),
  think: pix(["........", "........", "........", "aa.aa.aa", "aa.aa.aa", "........", "........", "........"], { a: "#2A1C18" }),
  wave: pix(["..a.a.a.", "..a.a.a.", "a.a.a.a.", "a.aaaaa.", "aaaaaaa.", ".aaaaaa.", "..aaaa..", "..aaaa.."], { a: "#C97F1E" }),
};

interface Day {
  home: { x: number; y: number };
  spots: { x: number; y: number }[];
  to: { x: number; y: number } | null;
  wait: number;
  deed: Deed | null;
  moving: boolean;
  left: boolean;
  held: number;
  walked: number;
}

export function createFolk(world: TownWorld) {
  const days = new WeakMap<Walker, Day>();

  /** Open ground, clear of doors, letters and other people's homes. */
  function free(p: Walker, x: number, y: number) {
    for (const dx of [-5, 0, 5]) if (world.walled(x + dx, y) || world.walled(x + dx, y - 4)) return false;
    return true;
  }
  function clearWay(p: Walker, from: { x: number; y: number }, to: { x: number; y: number }) {
    const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 3);
    for (let i = 1; i <= steps; i++) if (!free(p, from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps)) return false;
    return true;
  }
  /** The city's two roads are for cars. */
  const road = (x: number, y: number) => x > 1200 && x < 2000 && ((y > 628 && y < 672) || (y > 808 && y < 852));
  const busy = (p: Walker, x: number, y: number) =>
    (road(x, y) && !road(p.x, p.y))
    || world.doors.some((d) => Math.abs(d.x - x) < 18 && y > d.y - 8 && y < d.y + 24)
    || world.keep.some((k) => Math.hypot(k.x - x, k.y - y) < 20)
    || world.people.some((q) => q !== p && Math.hypot(q.x - x, q.y - y) < 18);

  function dayOf(p: Walker): Day {
    let day = days.get(p);
    if (day) return day;
    // Seeded by name and place, so a person's round is the same every visit.
    let seed = [...p.name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 2147483646, Math.round(p.x * 13 + p.y)) || 1;
    const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const home = { x: p.x, y: p.y };
    const spots: Day["spots"] = [];
    for (let i = 0; i < 40 && spots.length < 3 && !p.stay && !p.walk; i++) {
      const a = roll() * Math.PI * 2, far = 16 + roll() * (REACH - 16);
      const at = { x: Math.round(home.x + Math.cos(a) * far), y: Math.round(home.y + Math.sin(a) * far * 0.6) };
      if (world.zoneAt(at.x, at.y) === world.zoneAt(home.x, home.y) && !busy(p, at.x, at.y) && !spots.some((s) => Math.hypot(s.x - at.x, s.y - at.y) < 14) && clearWay(p, home, at)) spots.push(at);
    }
    day = { home, spots, to: null, wait: 1 + roll() * 6, deed: null, moving: false, left: false, held: 0, walked: 0 };
    days.set(p, day);
    return day;
  }

  function step(p: Walker, day: Day, x: number, y: number, dt: number) {
    const far = Math.hypot(x - p.x, y - p.y), by = Math.min(far, SPEED * dt);
    if (Math.abs(x - p.x) > 0.5) day.left = x < p.x;
    if (far > 0.01) { p.x += ((x - p.x) / far) * by; p.y += ((y - p.y) / far) * by; }
    day.walked += by;
    day.moving = true;
    return far - by < 0.5;
  }

  function update(now: Now) {
    const { dt, time, still } = now;
    for (const p of world.people) {
      // Those far away wait; nobody can see them.
      if (Math.abs(p.x - world.me.x) > 420 || Math.abs(p.y - world.me.y) > 300) continue;
      const day = dayOf(p);
      day.moving = false;
      day.held = Math.max(0, day.held - dt);
      if (still || day.held || Math.hypot(p.x - world.me.x, p.y - world.me.y) < NEAR) continue;
      if (p.walk) {
        // A long way to and fro, with a stop now and then.
        if (day.wait > 0) { day.wait -= dt; continue; }
        day.deed = null;
        const end = p.way > 0 ? p.walk[1] : p.walk[0];
        day.left = p.way < 0;
        p.x += p.way * Math.min(Math.abs(end - p.x), 16 * dt);
        day.walked += 16 * dt;
        day.moving = true;
        if (Math.abs(end - p.x) < 0.5) { p.way = p.way > 0 ? -1 : 1; day.wait = 2 + Math.random() * 4; day.deed = pick(p); }
        else if (Math.random() < dt / 14) { day.wait = 2 + Math.random() * 3; day.deed = pick(p); }
        continue;
      }
      if (!day.spots.length) continue;
      if (day.to) {
        if (step(p, day, day.to.x, day.to.y, dt)) {
          const home = day.to === day.home;
          day.to = null;
          // At night people mostly stay by their own door.
          day.wait = home ? (time === 2 ? 14 : 5) + Math.random() * 8 : 3 + Math.random() * 5;
          day.deed = home ? null : pick(p);
        }
        continue;
      }
      day.wait -= dt;
      if (day.wait > 0) continue;
      day.deed = null;
      const away = Math.hypot(p.x - day.home.x, p.y - day.home.y) > 2;
      day.to = away ? day.home : day.spots[Math.floor(Math.random() * day.spots.length)];
    }
  }
  const pick = (p: Walker) => { const from = DEEDS[p.look] ?? ANY; return from[Math.floor(Math.random() * from.length)]; };

  /** Tama's player points at someone: they wait to be talked to. */
  function hold(p: Walker) { const day = dayOf(p); day.held = Math.max(day.held, 4); day.moving = false; }

  function draw(g: CanvasRenderingContext2D, p: Walker, now: Now) {
    const day = days.get(p);
    const x = Math.round(p.x), y = Math.round(p.y);
    shade(g, p.x, p.y - 1, 7, 2.5);
    const { img } = p;
    if (day?.moving) {
      // Two steps: one foot up, then the other, with a small rise between.
      const foot = Math.floor(day.walked / 4) % 2, rise = Math.floor(day.walked / 2) % 2, top = img.height - 5, half = img.width / 2;
      g.save();
      g.translate(x, y - 24 - rise);
      if (day.left) g.scale(-1, 1);
      g.drawImage(img, 0, 0, img.width, top, -half, 0, img.width, top);
      g.drawImage(img, 0, top, half, 5, -half, top - (foot ? 1 : 0), half, 5);
      g.drawImage(img, half, top, half, 5, 0, top - (foot ? 0 : 1), half, 5);
      g.restore();
    } else {
      const breathe = now.still ? 0 : Math.floor(now.t * 1.4 + p.x) % 4 === 0 ? 1 : 0;
      g.drawImage(img, x - 7, y - 24 - breathe);
    }
    if (day?.deed && !day.moving && !now.still && Math.hypot(p.x - world.me.x, p.y - world.me.y) >= NEAR) {
      // A small paper tag above them says what they are doing.
      const up = Math.round(Math.sin(now.t * 3 + p.x));
      g.fillStyle = INK; g.fillRect(x + 4, y - 37 + up, 12, 12); g.fillRect(x + 6, y - 25 + up, 2, 2);
      g.fillStyle = "#FFF3DC"; g.fillRect(x + 5, y - 36 + up, 10, 10);
      g.drawImage(ICONS[day.deed], x + 6, y - 35 + up);
    }
  }

  return { update, draw, hold, moving: (p: Walker) => !!days.get(p)?.moving };
}
