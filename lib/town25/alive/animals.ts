// Birds and beasts. Small ones fly or hop off when Tama comes close and come back when she has gone.
import { INK, pix, seen, shade, stand, type Item, type Now, type TownWorld, type View } from "./kit";
import type { Water } from "./water";
import { regionAt } from "../zones";

export type Cry = "flutter" | "gull" | "quack" | "bark" | "splash" | "moo";
type Kind = "pigeon" | "sparrow" | "gull" | "duck" | "deer" | "dog" | "rabbit" | "fox" | "crab" | "butterfly";

const P = (rows: string[], c: Record<string, string>) => pix(rows, { k: INK, w: "#FFFFFF", ...c });
// Facing right. Two frames each.
const ART: Record<Exclude<Kind, "butterfly">, HTMLCanvasElement[]> = {
  pigeon: [
    P(["......kk.", ".....kggk", ".....kgko", "..kkkkgk.", ".kggggggk", "kgGGGGggk", ".kggggkk.", "...o.o..."], { g: "#9A93B0", G: "#6A5E86", o: "#FF7F5C" }),
    P([".........", ".........", "..kkkk...", ".kggggkk.", "kgGGGGggk", ".kggggkgk", "...o.okgk", "......koo"], { g: "#9A93B0", G: "#6A5E86", o: "#FF7F5C" }),
  ],
  sparrow: [
    P([".....kk.", "....kbbk", "...kbbko", ".kkbbbk.", "kbBBBwk.", ".kbbwk..", "...o.o.."], { b: "#C08A5A", B: "#7A4B3A", o: "#C97F1E" }),
    P(["........", "........", ".kkkk...", "kbBBBkk.", ".kbbwbbk", "...okbko", "...o.kk."], { b: "#C08A5A", B: "#7A4B3A", o: "#C97F1E" }),
  ],
  gull: [
    P(["........kkk.", ".......kwwwk", ".......kwkyy", "...kkkkkwwk.", "kkkGGGGwwwk.", ".kkGGGwwwwk.", "...kkwwwkk..", ".....o..o..."], { G: "#B8ADB0", y: "#FFB938", o: "#FF7F5C" }),
    P(["........kkk.", ".......kwwwk", ".......kwkyy", "...kkkkkwwk.", "kkkGGGGwwwk.", ".kkGGGwwwwk.", "...kkwwwkk..", "....o....o.."], { G: "#B8ADB0", y: "#FFB938", o: "#FF7F5C" }),
  ],
  duck: [
    P(["......kkk..", ".....kgggk.", ".....kgkgoo", "......kggk.", "k..kkkkwk..", "kkkbbbbbbk.", ".kbbBBBbbk.", "..kkkkkkk.."], { g: "#2F7A55", b: "#C08A5A", B: "#7A4B3A", o: "#FFB938" }),
    P(["...........", "......kkk..", ".....kgggk.", ".....kgkgoo", "k..kkkkwk..", "kkkbbbbbbk.", ".kbbBBBbbk.", "..kkkkkkk.."], { g: "#2F7A55", b: "#C08A5A", B: "#7A4B3A", o: "#FFB938" }),
  ],
  deer: [
    P(["...........k..k.", "...........kk.kk", "............kkk.", "...........kbbk.", "...........kbkbk", "...........kbbwk", "..kkkkkkkkkbbkk.", ".kbwbbwbbbbbbk..", "wkbbbwbbbbbbbk..", ".kbbbbbbbbbbk...", "..kbwwwwwbbk....", "..kbk.kk.kbk....", "..kbk.k..kbk....", "..kk..k..kk....."], { b: "#C97F4A", w: "#FFF3DC" }),
    P(["................", "................", "................", "................", "...........k..k.", "...........kkkk.", "..kkkkkkkkkbbk..", ".kbwbbwbbbbbbbk.", "wkbbbwbbbbbbbbbk", ".kbbbbbbbbbkbkbk", "..kbwwwwwbbkkbbk", "..kbk.kk.kbk.kk.", "..kbk.k..kbk....", "..kk..k..kk....."], { b: "#C97F4A", w: "#FFF3DC" }),
  ],
  dog: [
    P(["........kk..", ".k.....kbbk.", "kbk....kbkbk", "kbk....kbbwk", ".kbkkkkkbwkk", "..kbbbbbbbk.", "..kbbwwwbbk.", "..kbk..kbk..", "..kk...kk..."], { b: "#E0A35C", w: "#FFF3DC" }),
    P(["........kk..", ".......kbbk.", "k......kbkbk", "kbk....kbbwk", ".kbkkkkkbwko", "..kbbbbbbbk.", "..kbbwwwbbk.", "..kbk..kbk..", "..kk...kk..."], { b: "#E0A35C", w: "#FFF3DC", o: "#F291A8" }),
  ],
  rabbit: [
    P([".....kk.k.", "....kwpkpk", "....kwpkpk", ".....kwwk.", "..kkkwkwk.", ".kwwwwwwpk", "wkwwwwwkk.", ".kwwkkwk..", "..kk..kk.."], { p: "#FFC2CF" }),
    P(["..........", ".....kk.k.", "....kwpkpk", ".....kwpk.", "..kkkwkwk.", ".kwwwwwwpk", "wkwwwwwkk.", ".kwkkkkwk.", "kk......kk"], { p: "#FFC2CF" }),
  ],
  fox: [
    P([".........k..k.", ".........kokok", "kk.......koook", "kwkk.....kokok", "kwook....koowk", ".kooookkkkwwk.", "..kkooooooook.", "....koooooook.", "....kdk..kdk..", "....kk...kk..."], { o: "#E8792F", d: "#7A4B3A" }),
    P([".........k..k.", "kk.......kokok", "kwk......koook", "kwok.....kokok", ".kook....koowk", "..kookkkkkwwk.", "...koooooooook", "....kooooooook", "...kdk....kdk.", "...kk......kk."], { o: "#E8792F", d: "#7A4B3A" }),
  ],
  crab: [
    P(["kk.....kk", "kr.k.k.rk", ".k.k.k.k.", "..krrrk..", ".krrrrrk.", "krkrrrkrk", "k.k...k.k"], { r: "#E8564A" }),
    P([".........", "kk.k.k.kk", "kr.k.k.rk", ".kkrrrkk.", "..rrrrr..", ".krrrrrk.", ".k.k.k.k."], { r: "#E8564A" }),
  ],
};
const FLIES: Kind[] = ["pigeon", "sparrow", "gull"];
const HOPS: Kind[] = ["rabbit", "fox", "crab"];

/** Where each lot lives: kind, x, y, how many. The nearest open ground (water for ducks) is used. */
const HOMES: [Kind, number, number, number][] = [
  ["pigeon", 940, 790, 6], ["pigeon", 1060, 682, 4], ["pigeon", 1350, 1016, 4], ["pigeon", 2500, 1006, 4], ["pigeon", 3100, 250, 4], ["pigeon", 5350, 1008, 4], ["pigeon", 6750, 250, 3],
  ["sparrow", 510, 250, 4], ["sparrow", 260, 668, 3], ["sparrow", 1300, 272, 4], ["sparrow", 2150, 250, 3], ["sparrow", 3560, 270, 4], ["sparrow", 5250, 250, 4], ["sparrow", 4300, 252, 3],
  ["gull", 720, 1184, 3], ["gull", 1220, 1186, 3], ["gull", 3330, 1070, 3], ["gull", 6420, 1124, 3], ["gull", 6960, 1134, 3], ["gull", 4200, 1052, 3],
  ["duck", 1360, 145, 2], ["duck", 1480, 165, 3], ["duck", 620, 466, 3], ["duck", 1330, 466, 2], ["duck", 2760, 420, 3], ["duck", 2240, 1270, 3], ["duck", 5300, 1215, 3], ["duck", 5750, 1224, 2], ["duck", 5750, 470, 3],
  ["butterfly", 1210, 300, 3], ["butterfly", 1720, 300, 3], ["butterfly", 960, 110, 2], ["butterfly", 260, 660, 2], ["butterfly", 3700, 620, 3], ["butterfly", 5950, 320, 3], ["butterfly", 6900, 620, 3], ["butterfly", 2250, 140, 2],
  ["deer", 5480, 560, 2], ["deer", 5880, 590, 2], ["deer", 3420, 270, 1],
  ["dog", 330, 690, 1], ["dog", 1250, 872, 1], ["dog", 2350, 1010, 1], ["dog", 4700, 380, 1], ["dog", 5200, 700, 1], ["dog", 7060, 330, 1],
  ["rabbit", 4350, 390, 2], ["rabbit", 4120, 600, 2], ["rabbit", 4880, 560, 2], ["fox", 4960, 790, 1], ["fox", 450, 430, 1],
  ["crab", 6300, 1126, 3], ["crab", 6720, 1122, 2], ["crab", 7150, 1124, 2], ["crab", 880, 1190, 2],
];

interface Beast {
  kind: Kind;
  home: { x: number; y: number };
  x: number; y: number;
  to: { x: number; y: number };
  wait: number;
  left: boolean;
  /** Seconds since it took fright; 0 while calm. */
  fled: number;
  from: number;
  n: number;
}

export function createAnimals(world: TownWorld, water: Water, cry: (kind: Cry, x: number, y: number) => void) {
  const beasts: Beast[] = [];
  const open = (x: number, y: number) => !world.walled(x, y) && !world.walled(x - 5, y) && !world.walled(x + 5, y) && !world.walled(x, y - 4);
  const fits = (kind: Kind, x: number, y: number) => (kind === "butterfly" ? true : kind === "duck" ? water.at(x - 6, y) && water.at(x + 6, y) && water.at(x, y - 3) : open(x, y));
  /** A spot near home where this kind can be. */
  function spot(kind: Kind, home: { x: number; y: number }, far: number) {
    for (let i = 0; i < 12; i++) {
      const x = home.x + (Math.random() - 0.5) * far * 2, y = home.y + (Math.random() - 0.5) * far;
      if (fits(kind, x, y)) return { x, y };
    }
    return null;
  }
  const waiting = HOMES.map((home, lot) => ({ home, lot }));
  /** Places those whose home Tama has come near. */
  function make() {
    for (let at = waiting.length - 1; at >= 0; at--) {
      const { home: [kind, hx, hy, many], lot } = waiting[at];
      if (Math.abs(hx - world.me.x) > 500 || Math.abs(hy - world.me.y) > 500 || regionAt(hx) !== regionAt(world.me.x)) continue;
      waiting.splice(at, 1);
      let home: { x: number; y: number } | null = kind === "duck" ? water.near(hx, hy) : null;
      if (kind === "butterfly") home = { x: hx, y: hy };
      else if (kind !== "duck") for (let d = 0; !home && d < 80; d += 6) for (let a = 0; a < 16 && !home; a++) {
        const x = hx + Math.cos(a / 16 * 6.283) * d, y = hy + Math.sin(a / 16 * 6.283) * d;
        if (open(x, y)) home = { x, y };
      }
      if (!home) continue;
      for (let i = 0; i < many; i++) {
        const at = spot(kind, home, 24) ?? home;
        beasts.push({ kind, home, x: at.x, y: at.y, to: { ...at }, wait: Math.random() * 3, left: Math.random() < 0.5, fled: 0, from: 1, n: lot * 7 + i });
      }
    }
  }

  function update({ dt, still, time }: Now) {
    make();
    if (still) return;
    const { me } = world;
    for (const b of beasts) {
      if (Math.abs(b.x - me.x) > 420 || Math.abs(b.y - me.y) > 320) continue;
      const away = Math.hypot(b.x - me.x, b.y - me.y);
      if (FLIES.includes(b.kind)) {
        if (!b.fled && away < 30 && time !== 2) {
          b.fled = 0.001;
          b.from = b.x < me.x ? -1 : 1;
          cry(b.kind === "gull" ? "gull" : "flutter", b.x, b.y);
        }
        if (b.fled) {
          b.fled += dt;
          // Gone for a while, then down again once Tama has left.
          if (b.fled > 11) { if (Math.hypot(b.home.x - me.x, b.home.y - me.y) > 60) { const at = spot(b.kind, b.home, 24) ?? b.home; Object.assign(b, { x: at.x, y: at.y, to: { ...at }, fled: 0 }); } else b.fled = 8; }
          continue;
        }
      } else if (HOPS.includes(b.kind) && away < 30 && b.wait >= 0) {
        const at = spot(b.kind, { x: b.x + (b.x - me.x) * 1.4, y: b.y + (b.y - me.y) * 1.4 }, 16);
        if (at && Math.hypot(at.x - b.home.x, at.y - b.home.y) < 70) { b.to = at; b.wait = -1; }
      } else if (b.kind === "dog" && away < 26 && b.wait > -2) { b.wait = -6; b.left = me.x < b.x; cry("bark", b.x, b.y); }
      // Wander about.
      const dx = b.to.x - b.x, dy = b.to.y - b.y, far = Math.hypot(dx, dy);
      if (b.kind === "dog" && b.wait < -2) { b.wait = Math.min(-2.01, b.wait + dt); if (away > 40) b.wait = 2; continue; }
      if (far > 0.6) {
        const speed = b.wait < 0 ? 62 : b.kind === "butterfly" ? 16 : b.kind === "deer" ? 9 : b.kind === "duck" ? 8 : 13;
        const by = Math.min(far, speed * dt);
        const x = b.x + (dx / far) * by, y = b.y + (dy / far) * by;
        if (!fits(b.kind, x, y)) { b.to = { x: b.x, y: b.y }; continue; }
        b.x = x; b.y = y;
        if (Math.abs(dx) > 0.5) b.left = dx < 0;
      } else {
        if (b.wait < 0) b.wait = 1;
        b.wait -= dt;
        if (b.wait <= 0) {
          const at = spot(b.kind, b.home, b.kind === "butterfly" ? 36 : 26);
          if (at) b.to = at;
          b.wait = b.kind === "butterfly" ? 0.1 : 1 + Math.random() * 4;
          if (b.kind === "duck" && Math.random() < 0.08) cry("quack", b.x, b.y);
        }
      }
    }
  }

  function items(g: CanvasRenderingContext2D, list: Item[], view: View, { t, time, still }: Now) {
    for (const b of beasts) {
      if (!seen(view, b.x, b.y, 140)) continue;
      if (b.kind === "butterfly") {
        list.push({ base: b.y + 12, draw: () => {
          if (time === 2) { // Fireflies.
            const glow = (Math.sin(t * 2 + b.n) + 1) / 2;
            g.fillStyle = `rgba(220,255,140,${0.25 * glow})`; g.fillRect(b.x - 2, b.y - 8, 5, 5);
            g.fillStyle = `rgba(240,255,180,${glow})`; g.fillRect(b.x, b.y - 6, 1, 1);
            return;
          }
          const x = Math.round(b.x), y = Math.round(b.y - 10 + (still ? 0 : Math.sin(t * 5 + b.n) * 3)), open_ = still || Math.floor(t * 9 + b.n) % 2;
          g.fillStyle = ["#FFFFFF", "#FFB938", "#FF7F5C", "#9DB9F2"][b.n % 4];
          g.fillRect(x - (open_ ? 3 : 1), y - 2, open_ ? 3 : 1, 3); g.fillRect(x + 1, y - 2, open_ ? 3 : 1, 3);
          g.fillStyle = INK; g.fillRect(x, y - 2, 1, 4);
        } });
        continue;
      }
      const frames = ART[b.kind];
      const moving = Math.hypot(b.to.x - b.x, b.to.y - b.y) > 0.6;
      if (b.fled) {
        if (b.fled > 2.2) continue;
        // Each at its own pace, so a flock bursts apart instead of leaving in a line.
        const up = (b.fled * b.fled * 26 + b.fled * 20) * (0.6 + (b.n % 4) * 0.22), x = b.x + b.from * b.fled * (26 + (b.n % 5) * 13), y = b.y - up;
        list.push({ base: b.y + 200, draw: () => {
          g.globalAlpha = Math.max(0, 1 - b.fled / 2.2);
          stand(g, frames[0], x, y, b.from < 0);
          const flap = Math.floor(b.fled * 14) % 2 ? -4 : 1;
          g.fillStyle = b.kind === "sparrow" ? "#7A4B3A" : b.kind === "gull" ? "#FFFFFF" : "#9A93B0";
          g.fillRect(Math.round(x) - 4, Math.round(y) - 6 + flap, 7, 2);
          g.globalAlpha = 1;
        } });
        continue;
      }
      const beat = still ? 0 : moving ? Math.floor(t * 6 + b.n) % 2
        : b.kind === "dog" ? Math.floor(t * 4) % 2 : Math.floor(t * 0.9 + b.n * 0.37) % 3 === 0 ? 1 : 0;
      list.push({ base: b.y, draw: () => {
        if (b.kind === "duck") {
          g.fillStyle = "rgba(255,255,255,.55)";
          const ring = still ? 0 : Math.floor(t * 3 + b.n) % 3;
          g.fillRect(Math.round(b.x) - 8 - ring, Math.round(b.y) - 1, 4, 1); g.fillRect(Math.round(b.x) + 5 + ring, Math.round(b.y) - 1, 4, 1);
          stand(g, frames[0], b.x, b.y + (beat ? 1 : 0), b.left);
          return;
        }
        const hop = HOPS.includes(b.kind) && moving && b.kind !== "crab" ? Math.abs(Math.sin(t * 10 + b.n)) * 4 : 0;
        shade(g, b.x, b.y - 1, frames[0].width * 0.4, 2);
        stand(g, frames[beat], b.x, b.y - hop, b.left);
      } });
    }
  }
  return { update, items, beasts };
}
