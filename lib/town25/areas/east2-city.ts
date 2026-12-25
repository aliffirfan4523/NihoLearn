/** The canal quarter: giant food signs, a crossing full of people, a lantern alley and an electric shop. */
import { art, BLUE, COCOA, CORAL, CREAM, DARK_CORAL, DARK_GOLD, DARK_WISTERIA, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, LILAC, PINK, RED, STONE, WHITE, WISTERIA, WOOD, make, type Draw } from "../rooms/api";
import { vending, postbox } from "@/lib/street/scenery";
import type { Area, World } from "./api";
import { X0, barrel, block, board, crates, lampPost, lantern, noren, oval, pic, redBench, start, words } from "./east2-art";

const CANAL = { top: 442, bottom: 490, left: X0 + 12, right: X0 + 588 };
/** Footbridges, besides the road itself. */
const BRIDGES: [number, number][] = [[X0 + 68, X0 + 100], [X0 + 500, X0 + 532]];
const CROSS = { x0: X0 + 316, x1: X0 + 492, y0: 264, y1: 434 };

function paint(g: CanvasRenderingContext2D, r: Draw) {
  // Paving.
  r(X0, 0, 600, 620, "#D9D0E8");
  for (let y = 0; y < 620; y += 12) { r(X0, y, 600, 1, "#C9BEDD"); for (let x = X0 + ((y / 12) % 2) * 10; x < X0 + 600; x += 20) r(x, y, 1, 12, "#C9BEDD"); }
  // The alley floor is warm old stone.
  r(X0 + 4, 262, 272, 172, "#C9A89C");
  for (let y = 262; y < 434; y += 8) for (let x = X0 + 4 + ((y / 8) % 2) * 6; x < X0 + 264; x += 12) r(x, y, 11, 7, (x + y) % 36 ? "#B8948A" : "#D4B6A8");
  // The crossing: dark asphalt, stripes round the edges and two across the middle.
  const { x0, x1, y0, y1 } = CROSS;
  r(x0 - 2, y0, x1 - x0 + 2, y1 - y0, "#5B5076");
  for (let x = x0 + 18; x < x1 - 20; x += 9) { r(x, y0 + 4, 5, 20, WHITE); r(x, y1 - 24, 5, 20, WHITE); }
  for (let y = y0 + 28; y < y1 - 30; y += 9) { r(x0 + 2, y, 18, 5, WHITE); r(x1 - 22, y, 18, 5, WHITE); }
  for (let i = 1; i < 14; i++) { const x = x0 + 20 + i * 9.7, y = y0 + 26 + i * 8.4; r(x, y, 9, 6, CREAM); r(x1 - 29 - i * 9.7, y, 9, 6, CREAM); }
  // The canal, with stone walls and ends.
  const { top, bottom, left, right } = CANAL;
  r(left - 4, top - 5, right - left + 8, bottom - top + 9, INK);
  r(left - 3, top - 4, right - left + 6, bottom - top + 7, STONE);
  r(left, top, right - left, bottom - top, "#4F7BD9"); r(left, top, right - left, 7, "#3D5FB0");
  for (let x = left; x < right; x += 14) { r(x, top - 4, 1, 4, "#857A80"); r(x + 7, bottom, 1, 3, "#857A80"); }
  // Colours of the signs on the water.
  [[X0 + 28, DEEP_PINK], [X0 + 140, GOLD], [X0 + 232, CORAL], [X0 + 350, WISTERIA], [X0 + 440, GOLD], [X0 + 560, PINK]].forEach(([x, c], i) => {
    for (let k = 0; k < 6; k++) r((x as number) - 8 + ((k * 5 + i) % 7), top + 10 + k * 6, 14 - k, 2, c as string);
  });
  for (const [a, b] of BRIDGES) {
    r(a - 2, top - 8, b - a + 4, bottom - top + 14, INK); r(a, top - 7, b - a, bottom - top + 12, DARK_WOOD);
    for (let y = top - 7; y < bottom + 1; y += 6) { r(a + 3, y, b - a - 6, 5, WOOD); r(a + 3, y, b - a - 6, 1, "#D9A875"); }
    r(a, top - 7, 3, bottom - top + 12, RED); r(b - 3, top - 7, 3, bottom - top + 12, RED);
  }
}

/* ── Buildings with giant signs ── */
/** A plain front: flat roof, windows above, a door with a curtain in the middle. */
function front(r: Draw, x: number, y: number, w: number, h: number, wall: string, trim: string, curtain: string) {
  block(r, x, y, w, h, wall); r(x + 1, y + 1, w - 2, 5, trim); r(x + 1, y + 6, w - 2, 2, "rgba(42,28,24,.3)");
  const d = x + w / 2 - 13;
  block(r, d, y + h - 26, 26, 26, DARK_WOOD); r(d + 3, y + h - 22, 20, 21, "#5B3A2E"); noren(r, d + 2, y + h - 24, 22, 11, curtain);
  for (const wx of [x + 6, x + w - 30]) { block(r, wx, y + h - 22, 24, 15, "#FFE0A8"); r(wx + 11, y + h - 21, 2, 13, DARK_WOOD); r(wx + 3, y + h - 19, 4, 3, WHITE); }
}

/** The crab: it waves its claws and legs. */
const crab = () => pic(132, 62, (g, _, t) => {
  const up = Math.round(Math.sin(t * 3) * 3), leg = Math.round(Math.sin(t * 4) * 2);
  const line = (pts: number[][], w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  for (const side of [-1, 1]) {
    const x = (v: number) => 66 + side * v;
    for (let i = 0; i < 3; i++) {
      const pts = [[x(20), 36 + i * 4], [x(38 + i * 4), 30 + i * 9 + leg * (i % 2 ? 1 : -1)], [x(46 + i * 2), 44 + i * 7 + leg]];
      line(pts, 7, INK); line(pts, 4, i % 2 ? "#FF7F5C" : "#D9553A");
    }
    const arm = [[x(22), 28], [x(40), 24], [x(44), 16 + side * up]];
    line(arm, 9, INK); line(arm, 6, "#D9553A");
    const cx = x(47), cy = 11 + side * up;
    oval(g, cx, cy, 14, 11, INK); oval(g, cx, cy, 12.5, 9.5, "#D63A4F"); oval(g, cx - side * 2, cy - 3, 6, 3, "#FF7F5C");
    g.fillStyle = INK; g.beginPath(); g.moveTo(cx - side * 2, cy); g.lineTo(cx + side * 6, cy - 13); g.lineTo(cx + side * 9, cy - 3); g.fill();
  }
  oval(g, 66, 34, 30, 19, INK); oval(g, 66, 34, 28.5, 17.5, "#D63A4F"); oval(g, 66, 29, 20, 9, "#FF7F5C");
  for (const x of [55, 77]) { line([[x, 20], [x + (x < 66 ? -2 : 2), 11]], 4, INK); oval(g, x + (x < 66 ? -2 : 2), 10, 5, 5, INK); oval(g, x + (x < 66 ? -2 : 2), 10, 3.5, 3.5, WHITE); oval(g, x + (x < 66 ? -1 : 1), 11, 1.8, 1.8, INK); }
  g.fillStyle = INK; g.fillRect(60, 40, 12, 2); g.fillRect(58, 38, 2, 2); g.fillRect(72, 38, 2, 2);
}, true);
const crabShop = () => {
  const legs = crab();
  return pic(150, 140, (g, r) => {
    front(r, 3, 62, 144, 78, "#FFF3DC", "#D63A4F", "#D63A4F");
    board(g, r, 27, 92, 96, 19, "まるはさみ", "#D63A4F", WHITE, 12);
    for (let x = 8; x < 140; x += 13) lantern(r, x + 1, 68);
    g.drawImage(legs, 9, 6);
  }, true);
};
const octopus = () => pic(64, 54, (g, _, t) => {
  const wave = Math.sin(t * 2.5) * 3;
  for (let i = 0; i < 6; i++) {
    const x = 12 + i * 8, side = i < 3 ? -1 : 1;
    for (let k = 0; k < 6; k++) oval(g, x + side * (k * k) * 0.28 + Math.sin(k + i) * 1.5 + (i % 2 ? wave : -wave) * k / 6, 34 + k * 3, 5 - k * 0.5, 4 - k * 0.3, k % 2 ? "#D63A4F" : INK);
  }
  oval(g, 32, 22, 22, 21, INK); oval(g, 32, 22, 20.5, 19.5, "#D63A4F"); oval(g, 26, 13, 8, 5, "#FF7F5C");
  r2(g, 14, 9, 36, 5, WHITE); for (let x = 17; x < 48; x += 7) r2(g, x, 9, 3, 5, BLUE);
  for (const x of [24, 40]) { oval(g, x, 22, 5, 6, WHITE); oval(g, x, 23, 2.5, 3, INK); }
  oval(g, 32, 33, 5.5, 4.5, INK); oval(g, 32, 33, 3.5, 2.8, "#FFC2CF");
}, true);
const r2 = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const takoShop = () => {
  const head = octopus();
  return pic(92, 126, (g, r) => {
    front(r, 2, 52, 88, 74, GOLD, "#D9553A", "#7657B8");
    board(g, r, 8, 74, 76, 18, "ぐるたこ", CREAM, "#D63A4F", 12);
    for (let x = 4; x < 88; x += 7) r(x, 60, 7, 9, (x / 7) % 2 < 1 ? "#D63A4F" : WHITE);
    g.drawImage(head, 14, 2);
  }, true);
};
const gyozaShop = () => pic(98, 112, (g, r) => {
  front(r, 2, 42, 94, 70, "#FFE6EC", "#7657B8", "#D9553A");
  board(g, r, 14, 62, 70, 18, "ぎょうざ", "#4B2A20", CREAM, 11);
  // One giant dumpling, pleated along the top.
  oval(g, 49, 36, 42, 24, INK); oval(g, 49, 36, 40, 22, "#FFF3DC"); oval(g, 49, 46, 34, 9, "#F5B85A"); oval(g, 49, 49, 28, 6, "#C97F1E");
  for (let i = 0; i < 6; i++) { const x = 24 + i * 10; oval(g, x, 16 + Math.abs(i - 2.5) * 3, 5, 6, INK); oval(g, x, 17 + Math.abs(i - 2.5) * 3, 3.5, 5, "#FFF3DC"); r(x - 1, 22 + Math.abs(i - 2.5) * 2, 1, 8, "#E8C9A0"); }
});
const electric = () => pic(156, 156, (g, r, t) => {
  const on = Math.floor(t * 2) % 2;
  block(r, 3, 24, 150, 132, "#DCCEFC"); r(4, 25, 148, 6, DARK_WISTERIA);
  // A turning star on the roof.
  for (const [dx, dy, w, h] of [[-2, -14, 5, 28], [-14, -2, 28, 5], [-7, -7, 15, 15]]) r(78 + dx, 14 + dy, w, h, INK);
  r(77, 2, 3, 24, on ? GOLD : CREAM); r(66, 13, 25, 3, on ? GOLD : CREAM); r(73, 9, 11, 11, on ? CREAM : GOLD);
  board(g, r, 20, 32, 116, 22, "ピカリでんき", "#4F7BD9", WHITE, 13);
  for (let i = 0; i < 24; i++) r(21 + i * 5, 56, 3, 3, (i + on) % 2 ? GOLD : CORAL);
  // Windows of screens.
  for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) { const x = 10 + i * 35, y = 62 + row * 26; block(r, x, y, 30, 21, INK); r(x + 2, y + 2, 26, 17, [LIGHT_BLUE, PINK, "#FFE0A8", LILAC][(i + row + on) % 4]); r(x + 5, y + 11, 12, 6, DARK_WISTERIA); r(x + 18, y + 5, 6, 6, WHITE); }
  r(4, 114, 148, 8, "#D63A4F"); words(g, "ゲーム・でんきせいひん", 78, 118, 8, WHITE);
  block(r, 63, 126, 30, 30, "#75645C"); r(66, 129, 11, 26, LIGHT_BLUE); r(79, 129, 11, 26, LIGHT_BLUE); r(68, 133, 3, 8, WHITE);
  for (const x of [8, 102]) { block(r, x, 128, 46, 24, "#FFF3DC"); for (let i = 0; i < 3; i++) { block(r, x + 4 + i * 14, 138, 10, 11, [CORAL, GOLD, WISTERIA][i]); r(x + 7 + i * 14, 132, 4, 6, STONE); } }
}, true);
/** A tall upright sign that hangs beside a shop. */
const upright = (text: string, back: string, ink: string) => pic(17, 14 + text.length * 12, (g, r) => {
  block(r, 1, 0, 15, 6 + text.length * 12, back); [...text].forEach((c, i) => words(g, c, 8.5, 9 + i * 12, 10, ink)); r(7, 6 + text.length * 12, 3, 8, INK);
});

/** One of the tiny eateries in the alley. */
const stall = (text: string, wall: string, curtain: string, roof: string) => pic(66, 56, (g, r) => {
  block(r, 0, 2, 66, 12, roof); for (let x = 4; x < 64; x += 7) r(x, 3, 2, 10, "rgba(42,28,24,.3)");
  block(r, 3, 13, 60, 43, wall); r(4, 14, 58, 2, "rgba(42,28,24,.3)");
  board(g, r, 9, 5, 48, 14, text, CREAM, INK, 9);
  block(r, 19, 27, 28, 29, "#5B3A2E"); r(21, 40, 24, 8, "#FFE0A8"); noren(r, 20, 28, 26, 13, curtain);
  for (const x of [6, 51]) lantern(r, x, 25);
  r(5, 44, 12, 10, DARK_WOOD); r(49, 44, 12, 10, DARK_WOOD); r(6, 46, 10, 1, WOOD); r(50, 46, 10, 1, WOOD);
});
const lanterns = (w: number) => make(w, 46, (_, r) => {
  for (let x = 0; x < w; x++) r(x, 1 + Math.round(Math.sin((x / w) * Math.PI) * 4), 1, 1, INK);
  for (let x = 8; x < w - 10; x += 24) lantern(r, x, 2 + Math.round(Math.sin(((x + 4) / w) * Math.PI) * 4), (x / 24) % 2 < 1 ? "#D63A4F" : "#FFB938", (x / 24) % 2 < 1 ? "#FF7F5C" : "#FFF3DC");
});
const archway = () => pic(28, 66, (g, r) => {
  r(12, 26, 4, 40, INK); r(13, 26, 2, 39, "#D63A4F");
  block(r, 2, 0, 24, 60, "#4B2A20"); [..."よこちょう"].forEach((c, i) => words(g, c, 14, 8 + i * 11, 9, CREAM));
});

const railing = (w: number) => make(w, 9, (_, r) => { r(0, 1, w, 2, INK); r(0, 2, w, 1, "#D63A4F"); for (let x = 0; x < w; x += 9) { r(x, 0, 3, 9, INK); r(x + 1, 1, 1, 7, "#FF7F5C"); } });
const bridgeRail = () => make(5, 66, (_, r) => { r(0, 4, 5, 60, INK); r(1, 5, 3, 58, "#D63A4F"); for (const y of [0, 30, 58]) { block(r, 0, y, 5, 8, GOLD); } });
const boat = () => pic(62, 24, (g, r, t) => {
  const b = Math.floor(t * 1.5) % 2;
  r(2, 11 + b, 58, 2, INK); r(4, 13 + b, 54, 6, INK); r(10, 19 + b, 42, 3, INK); r(5, 13 + b, 52, 5, "#D63A4F"); r(11, 18 + b, 40, 2, DARK_CORAL);
  for (let i = 0; i < 4; i++) { oval(g, 17 + i * 10, 8 + b, 3.5, 3.5, INK); oval(g, 17 + i * 10, 8 + b, 2.5, 2.5, "#F6C9A8"); r(14 + i * 10, 11 + b, 7, 3, [BLUE, GOLD, DEEP_PINK, WHITE][i]); }
  r(4, 22, 12, 1, WHITE); r(46, 23, 14, 1, WHITE);
}, true);
const glints = () => pic(576, 44, (g, r, t) => {
  for (let i = 0; i < 46; i++) { const x = (i * 89 + t * (i % 2 ? 6 : 9)) % 570, y = 6 + ((i * 7) % 34); if (!BRIDGES.some(([a, b]) => x > a - CANAL.left - 10 && x < b - CANAL.left + 4) && !(x > 264 && x < 308)) r(Math.round(x), y, 6, 1, "#9DB9F2"); }
}, true);
/** The puffer fish lantern, a giant that bobs. */
const fuguShop = () => pic(96, 110, (g, r, t) => {
  const b = Math.round(Math.sin(t * 2) * 1.5);
  front(r, 2, 46, 92, 64, "#E4ECFA", "#4F7BD9", "#4F7BD9");
  board(g, r, 20, 68, 56, 16, "ふぐ", CREAM, INK, 11);
  r(47, 0, 2, 8, INK);
  oval(g, 48, 26 + b, 34, 22, INK); oval(g, 48, 26 + b, 32.5, 20.5, "#A98BEB"); oval(g, 48, 34 + b, 28, 11, WHITE);
  for (const [x, y] of [[32, 14], [46, 9], [60, 15], [70, 24], [26, 24]]) oval(g, x, y + b, 3, 2.5, DARK_WISTERIA);
  for (const x of [12, 84]) { oval(g, x, 30 + b, 8, 6, INK); oval(g, x, 30 + b, 6.5, 4.5, "#FFB938"); }
  oval(g, 38, 24 + b, 5, 5, WHITE); oval(g, 39, 25 + b, 2.5, 2.5, INK); oval(g, 62, 24 + b, 5, 5, WHITE); oval(g, 61, 25 + b, 2.5, 2.5, INK);
  oval(g, 50, 34 + b, 4, 3, INK); oval(g, 50, 34 + b, 2.2, 1.5, DEEP_PINK);
}, true);
const foodCart = (text: string, cloth: string) => pic(52, 46, (g, r) => {
  r(4, 14, 3, 28, INK); r(45, 14, 3, 28, INK); block(r, 0, 0, 52, 17, cloth); words(g, text, 26, 8.5, 9, WHITE);
  block(r, 2, 26, 48, 14, WOOD); r(3, 34, 46, 5, DARK_WOOD); for (let i = 0; i < 8; i++) { r(6 + i * 5, 22, 4, 5, INK); r(7 + i * 5, 23, 2, 3, i % 2 ? GOLD : DARK_GOLD); }
  oval(g, 11, 42, 4, 4, INK); oval(g, 41, 42, 4, 4, INK);
});
const signal = () => make(12, 40, (_, r) => { r(5, 10, 3, 30, INK); block(r, 0, 0, 12, 12, "#4B4470"); r(2, 3, 3, 4, "#FF7F5C"); r(7, 3, 3, 4, "#9DB9F2"); });
const screenTower = () => pic(92, 128, (g, r, t) => {
  block(r, 2, 4, 88, 124, "#75645C"); r(3, 5, 86, 5, INK);
  const k = Math.floor(t / 2) % 3;
  block(r, 8, 14, 76, 48, INK); r(10, 16, 72, 44, ["#4F7BD9", "#D9553A", "#7657B8"][k]);
  words(g, ["いらっしゃい！", "おいしいよ！", "あそぼう！"][k], 46, 30, 10, WHITE);
  oval(g, 46, 48, 9, 8, WHITE); r(40, 39, 4, 5, CORAL); r(48, 39, 4, 5, COCOA); r(42, 46, 2, 2, INK); r(48, 46, 2, 2, INK); r(45, 50, 2, 1, DEEP_PINK);
  for (let y = 68; y < 100; y += 14) for (let x = 10; x < 78; x += 18) { block(r, x, y, 14, 10, (x + y) % 4 ? "#FFE0A8" : LIGHT_BLUE); }
  block(r, 32, 104, 28, 24, LIGHT_BLUE); r(45, 105, 2, 22, INK);
}, true);

function build(w: World) {
  start();
  const flat = (img: HTMLCanvasElement, x: number, base: number) => w.add(img, x, base, undefined, false, true);
  const door = (x: number, y: number, ja: string, room: string, title: string, romaji: string, note: string) => w.door(x, y, ja, { room: `east2-${room}`, title, romaji, note });

  // The north side of the road: the big signs.
  w.add(electric(), X0 + 84, 188, [150, 30], true);
  door(X0 + 84, 188, "ピカリでんき", "denki", "Pikari Electric", "pikari denki", "Electric goods, and games upstairs.");
  w.add(takoShop(), X0 + 218, 188, [86, 30], true);
  door(X0 + 218, 188, "ぐるたこ", "takoyaki", "Takoyaki shop", "guru tako", "Cook your own takoyaki.");
  w.add(crabShop(), X0 + 366, 190, [144, 32], true);
  door(X0 + 366, 190, "まるはさみ", "crab", "Crab restaurant", "maru hasami", "Look for the giant crab.");
  w.add(gyozaShop(), X0 + 520, 188, [92, 30], true);
  w.add(upright("たこやき", "#D63A4F", WHITE), X0 + 168, 186);
  w.add(upright("かに", "#FFF3DC", "#D63A4F"), X0 + 280, 192);
  w.add(upright("ごはん", "#7657B8", WHITE), X0 + 456, 188);
  w.add(upright("ラーメン", "#FFB938", INK), X0 + 585, 188);
  w.sign(X0 + 456, 220, "かに の みせ", "The crab restaurant is the one with the moving crab.");
  w.add(art(vending()), X0 + 160, 222, [16, 9]); w.light(X0 + 160, 208, 24);
  w.add(crates(), X0 + 572, 214, [22, 10]); w.add(barrel(), X0 + 290, 214, [12, 8]);
  for (const x of [24, 268, 420, 548]) { w.add(lampPost(), X0 + x, 232, [6, 4]); w.light(X0 + x, 206, 44); }
  for (const x of [50, 116, 190, 246, 330, 400, 500, 560]) w.light(X0 + x, 170, 34);

  // The lantern alley: two rows of tiny eateries with lanterns strung between.
  const eat: [string, string, string, string][] = [["やきとり", "#F3DCC0", "#D63A4F", "#75645C"], ["おでん", "#E8C9A0", "#4F7BD9", "#9B5A3C"], ["ラーメン", "#FFF0E0", "#D9553A", "#654F9C"]];
  eat.forEach(([text, wall, curtain, roof], i) => w.add(stall(text, wall, curtain, roof), X0 + 42 + i * 82, 318, [64, 24], true));
  door(X0 + 42, 318, "やきとり", "yakitori", "Yakitori counter", "yakitori", "Grilled chicken on sticks.");
  door(X0 + 124, 318, "おでん", "oden", "Oden stall", "oden", "A warm pot of many things.");
  [["うどん", "#E4ECFA", "#7657B8", "#4F7BD9"], ["すし", "#FFE6EC", "#4B2A20", "#D9553A"]].forEach(([text, wall, curtain, roof], i) => w.add(stall(text, wall, curtain, roof), X0 + 148 + i * 80, 424, [64, 22], true));
  w.add(stall("おちゃ", "#FFF3DC", "#A98BEB", "#75645C"), X0 + 34, 424, [62, 22], true);
  flat(lanterns(250), X0 + 134, 360);
  flat(lanterns(250), X0 + 134, 396);
  w.add(archway(), X0 + 268, 318, [6, 4]);
  w.add(crates(), X0 + 269, 421, [22, 10]); w.add(barrel(), X0 + 74, 352, [12, 8]); w.add(barrel(), X0 + 190, 380, [12, 8]);
  w.add(redBench(), X0 + 218, 336, [30, 7]);
  for (const [x, y] of [[42, 326], [124, 326], [206, 326], [148, 428], [228, 428], [34, 428], [134, 362]]) w.light(X0 + x, y - 14, 36);
  w.sign(X0 + 250, 356, "ちょうちん よこちょう", "Lantern Alley: small places to eat, close together.");

  // The crossing, its lights and the big screen.
  for (const [x, y] of [[CROSS.x0 + 6, CROSS.y0 + 4], [CROSS.x1 - 6, CROSS.y0 + 4], [CROSS.x0 + 6, CROSS.y1], [CROSS.x1 - 6, CROSS.y1]]) { w.add(signal(), x, y, [6, 4]); w.light(x, y - 30, 26); }
  w.add(screenTower(), X0 + 546, 396, [88, 28], true); w.light(X0 + 546, 310, 70);
  w.add(art(postbox()), X0 + 510, 424, [10, 6]);
  w.add(art(vending()), X0 + 580, 424, [16, 9]); w.light(X0 + 580, 410, 24);
  w.sign(X0 + 508, 288, "おうだん ほどう", "A crossing. Wait for the light, then walk. People cross every way at once.");

  // The canal and its rails, bridges and boat.
  w.block(CANAL.left, CANAL.top, BRIDGES[0][0] + 3, CANAL.bottom);
  w.block(BRIDGES[0][1] - 3, CANAL.top, X0 + 285, CANAL.bottom);
  w.block(X0 + 315, CANAL.top, BRIDGES[1][0] + 3, CANAL.bottom);
  w.block(BRIDGES[1][1] - 3, CANAL.top, CANAL.right, CANAL.bottom);
  flat(glints(), CANAL.left + 288, CANAL.bottom);
  const spans: [number, number][] = [[CANAL.left, BRIDGES[0][0] - 2], [BRIDGES[0][1] + 2, X0 + 282], [X0 + 318, BRIDGES[1][0] - 2], [BRIDGES[1][1] + 2, CANAL.right]];
  for (const [a, b] of spans) { flat(railing(b - a), (a + b) / 2, CANAL.top + 1); flat(railing(b - a), (a + b) / 2, CANAL.bottom + 5); }
  for (const x of [X0 + 282, X0 + 318]) flat(bridgeRail(), x, CANAL.bottom + 9);
  flat(boat(), X0 + 420, CANAL.bottom - 8);
  for (const x of [40, 250, 350, 470, 560]) w.light(X0 + x, CANAL.top + 20, 30);

  // The south bank.
  w.add(fuguShop(), X0 + 204, 590, [90, 28], true); w.light(X0 + 204, 520, 46);
  w.add(foodCart("くしかつ", "#4F7BD9"), X0 + 372, 556, [48, 16], true); w.light(X0 + 372, 540, 34);
  w.add(foodCart("たいやき", "#D9553A"), X0 + 446, 556, [48, 16], true); w.light(X0 + 446, 540, 34);
  for (const x of [34, 134, 262, 530, 580]) w.tree(x % 2 ? "ginkgo" : "blossom", X0 + x, 562);
  for (const x of [68, 330, 488]) { w.add(redBench(), X0 + x, 526, [30, 7]); }
  for (const x of [120, 268, 410, 560]) { w.add(lampPost(), X0 + x, 516, [6, 4]); w.light(X0 + x, 490, 44); }
  for (let x = 36; x < 600; x += 76) if (Math.abs(x - 300) > 40) w.tree(x % 3 ? "wisteria" : "maple", X0 + x, 614);
  w.add(crates(), X0 + 152, 590, [22, 10]); w.add(barrel(), X0 + 262, 590, [12, 8]); w.add(barrel(), X0 + 411, 580, [12, 8]);
  w.sign(X0 + 330, 590, "かわ の ふね", "Boats go up and down the canal and show people the signs.");

  w.person("chef", "Takoyaki cook", X0 + 250, 204, [["たこやきは あついで。", "Takoyaki wa atsui de.", "Takoyaki is hot, you know."], ["じぶんで やってみる？ おもろいで。", "Jibun de yatte miru? Omoroi de.", "Want to try making it yourself? It's fun."]]);
  w.person("tourist", "Tourist", X0 + 404, 214, [["うわ、かに めっちゃ でかい！", "Uwa, kani meccha dekai!", "Whoa, that crab's super huge!"], ["しゃしんを とっても いいですか。", "Shashin o totte mo ii desu ka.", "May I take a photo?"]]);
  w.person("cook", "Alley cook", X0 + 96, 346, [["いらっしゃい！ あいてるで。", "Irasshai! Aiteru de.", "Welcome! There are seats."], ["ここ、みんな ちいさい みせやねん。", "Koko, minna chiisai mise ya nen.", "All the places here are tiny."]]);
  w.person("student", "Student", X0 + 312, 540, [["かわの ふね、のりたいわあ。", "Kawa no fune, noritai waa.", "I wanna ride the canal boat."]]);
  w.person("clerk", "Office worker", X0 + 346, 280, [["ひと、おおいですねえ。", "Hito, ooi desu nee.", "So many people, huh."]], [X0 + 324, X0 + 486]);
  w.person("dancer", "Passer-by", X0 + 470, 308, [["あおに なりました。", "Ao ni narimashita.", "The light has turned blue. (In Japanese the go light is called ao.)"]], [X0 + 324, X0 + 486]);
  w.person("ken", "Ken", X0 + 392, 342, [["ちょっと でんきやさんに。", "Chotto denkiya-san ni.", "Just off to the electric shop."]], [X0 + 324, X0 + 486]);
  w.person("yui", "Yui", X0 + 436, 376, [["かに、たべたいなあ。", "Kani, tabetai naa.", "I feel like eating crab."]], [X0 + 324, X0 + 486]);
  w.person("sam", "Sam", X0 + 362, 412, [["みぎ、ひだり、もういちど みぎ！", "Migi, hidari, mou ichido migi!", "Look right, left, and right again!"]], [X0 + 324, X0 + 486]);
  w.person("runner", "Runner", X0 + 120, 512, [["かわの そばは きもちええなあ。", "Kawa no soba wa kimochi ee naa.", "It feels so nice by the canal."]], [X0 + 30, X0 + 560]);
}

export const city = {
  name: "Canal Quarter",
  ja: "かわぞい の まち",
  box: [X0, 0, X0 + 600, 620] as Area["box"],
  go: { x: X0 + 300, y: 247 },
  letter: { kana: "ネ", x: X0 + 262, y: 405 },
  paint,
  build,
};
