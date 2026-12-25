/** The easternmost column: Komorebi Hill to the north and Salt Cat Bay to the south. All names are made up. */
import { meadow } from "./meadow";
import type { Area, World } from "./api";
import { BLUE, COCOA, CORAL, CREAM, DARK_CORAL, DARK_GOLD, DARK_WISTERIA, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, LILAC, PINK, RED, STONE, WHITE, WISTERIA, WOOD, art, make, type Draw } from "../rooms/api";
import { box, oval } from "../rooms/places-kit";
import { stoneLantern, streetLamp, pine, parasol } from "@/lib/street/town-art";
import { vending, postbox } from "@/lib/street/scenery";
import { catArt, deerArt, foxArt, gateArt, glassArt, type CatCoat } from "./east3-art";
import { hillRooms } from "./east3-hill";
import { bayRooms } from "./east3-bay";

/* ── Places shared by the painting and the building ── */
const TUNNEL = 3240; // middle of the path of gates
const CANAL = { x: 3424, w: 26, top: 652, end: 972, bridges: [742, 884] };
const SHORE = 1100;
const BRIDGE = { x: 3300, top: SHORE - 6, end: 1236 };
const ISLE = { x: 3300, y: 1266 };
const DECK = { x0: 3534, x1: 3686, end: 1184 };
const MOLE = { x0: 3718, x1: 3786, end: 1274 };

/* ── Pictures for the hill ── */
const shrineHall = () => make(96, 80, (g, r) => {
  box(r, 10, 34, 76, 46, CREAM); for (const x of [11, 27, 63, 79]) box(r, x, 35, 6, 45, RED);
  r(35, 46, 26, 34, INK); r(37, 48, 22, 32, COCOA); r(47, 48, 2, 32, DARK_WOOD);
  for (let y = 0; y < 30; y++) { const wide = 46 + y * 1.7; r(48 - wide / 2, 8 + y, wide, 1, y % 4 === 3 ? DARK_WISTERIA : "#4B4470"); r(48 - wide / 2, 8 + y, 1, 1, INK); r(47 + wide / 2, 8 + y, 1, 1, INK); }
  box(r, 20, 2, 56, 8, GOLD); box(r, 0, 36, 96, 5, DARK_CORAL);
  r(22, 43, 52, 2, "#E8C9A0"); for (const x of [26, 36, 58, 68]) { r(x, 45, 3, 4, WHITE); r(x + 2, 49, 3, 3, WHITE); }
  oval(g, 48, 46, 4, 4, INK); oval(g, 48, 46, 3, 3, GOLD); for (let y = 50; y < 66; y++) r(47, y, 2, 1, y % 4 < 2 ? RED : WHITE);
});
/** A farmhouse with a steep, thick thatched roof. */
const thatched = () => make(128, 104, (_, r) => {
  box(r, 14, 62, 100, 42, "#6E4636");
  for (let x = 20; x < 112; x += 12) r(x, 63, 2, 40, COCOA);
  box(r, 24, 72, 30, 20, "#FFE0A8"); for (let x = 29; x < 54; x += 5) r(x, 73, 1, 18, DARK_WOOD); r(25, 81, 28, 1, DARK_WOOD);
  box(r, 68, 68, 24, 36, DARK_WOOD); r(79, 70, 2, 34, COCOA); r(72, 74, 5, 9, CREAM); r(83, 74, 5, 9, CREAM);
  box(r, 98, 76, 12, 12, LILAC);
  for (let y = 0; y < 66; y++) {
    const half = Math.min(64, 18 + y * 0.82);
    r(64 - half, 4 + y, half * 2, 1, y % 7 === 6 ? "#8F6A4A" : y < 8 ? "#8F6A4A" : "#C9A06E");
    r(64 - half, 4 + y, 2, 1, INK); r(62 + half, 4 + y, 2, 1, INK);
  }
  for (let i = 0; i < 260; i++) { const y = 10 + ((i * 37) % 56), half = Math.min(62, 16 + y * 0.82), x = 64 - half + ((i * 53) % Math.floor(half * 2 - 3)); r(x, 4 + y, 1, 3, i % 2 ? "#E4C28E" : "#A87F56"); }
  r(0, 69, 128, 3, INK); box(r, 40, 0, 48, 8, "#6E4636"); for (let x = 45; x < 86; x += 9) r(x, 1, 3, 6, "#C9A06E");
  box(r, 54, 28, 20, 18, DARK_WOOD); r(57, 31, 14, 12, "#FFE0A8"); r(63, 31, 2, 12, DARK_WOOD);
});
const fence = (w: number) => make(w, 16, (_, r) => {
  for (let x = 0; x < w - 3; x += 16) { r(x, 1, 5, 15, INK); r(x + 1, 2, 3, 13, WOOD); }
  r(0, 4, w, 3, INK); r(0, 5, w, 1, WOOD); r(0, 10, w, 3, INK); r(0, 11, w, 1, WOOD);
});
const fenceUp = (h: number) => make(6, h, (_, r) => { r(1, 0, 4, h, INK); r(2, 0, 2, h, WOOD); for (let y = 0; y < h - 8; y += 18) { r(0, y, 6, 8, INK); r(1, y + 1, 4, 6, DARK_WOOD); } });
const hay = () => make(22, 20, (g, r) => { oval(g, 11, 11, 10, 9, INK); oval(g, 11, 11, 9, 8, "#E4C28E"); for (let x = 4; x < 19; x += 4) r(x, 6, 1, 11, "#A87F56"); r(2, 11, 18, 2, DARK_WOOD); r(10, 0, 2, 4, "#A87F56"); });
const scarecrow = () => make(24, 34, (g, r) => {
  r(11, 12, 2, 22, DARK_WOOD); r(1, 16, 22, 2, DARK_WOOD); box(r, 6, 14, 12, 12, BLUE); r(9, 18, 3, 3, CORAL);
  oval(g, 12, 10, 5, 5, INK); oval(g, 12, 10, 4, 4, CREAM); r(10, 9, 1, 1, INK); r(14, 9, 1, 1, INK); r(11, 12, 3, 1, RED);
  r(3, 5, 18, 2, INK); box(r, 7, 1, 10, 5, GOLD);
});
const persimmons = () => make(44, 32, (_, r) => {
  r(0, 1, 44, 3, INK); r(2, 2, 3, 30, DARK_WOOD); r(39, 2, 3, 30, DARK_WOOD);
  for (let x = 9; x < 38; x += 7) { r(x + 1, 4, 1, 22, COCOA); for (let y = 6; y < 26; y += 7) box(r, x - 1, y, 5, 5, "#F08030"); }
});
const umbrella = () => make(46, 44, (g, r) => {
  r(22, 8, 2, 30, DARK_WOOD);
  oval(g, 23, 10, 22, 9, INK); oval(g, 23, 9, 20, 7.5, RED); r(3, 11, 40, 2, DARK_CORAL); for (let x = 8; x < 42; x += 7) r(x, 6, 1, 6, "#F06A7B"); r(22, 0, 2, 3, INK);
  box(r, 4, 30, 38, 7, RED); r(6, 37, 3, 7, INK); r(37, 37, 3, 7, INK); box(r, 10, 26, 7, 5, CREAM); box(r, 28, 26, 9, 4, WOOD);
});
const trellis = () => make(70, 48, (g, r) => {
  for (const x of [4, 63]) { r(x, 8, 4, 40, INK); r(x + 1, 8, 2, 39, DARK_WOOD); }
  r(0, 8, 70, 4, INK); r(1, 9, 68, 2, WOOD);
  for (let i = 0; i < 16; i++) { const x = 4 + i * 4, long = 8 + ((i * 7) % 14); for (let y = 0; y < long; y += 3) oval(g, x + (y % 2), 11 + y, 2.4, 2.4, y < 5 ? DARK_WISTERIA : i % 2 ? WISTERIA : LILAC); }
  for (let i = 0; i < 12; i++) oval(g, 5 + i * 5.5, 8 + (i % 3), 5, 4, i % 2 ? WISTERIA : DARK_WISTERIA);
});

/* ── Pictures for the bay ── */
const glassShop = () => make(108, 92, (g, r) => {
  box(r, 4, 26, 100, 66, "#C86A52");
  for (let y = 30; y < 90; y += 6) for (let x = 6 + ((y / 6) % 2) * 6; x < 100; x += 12) r(x, y, 10, 1, "#A04F3C");
  for (let y = 0; y < 26; y++) { const wide = 40 + y * 2.6; r(54 - wide / 2, 4 + y, wide, 1, y % 5 === 4 ? "#2F4E9C" : "#4F7BD9"); r(54 - wide / 2, 4 + y, 1, 1, INK); r(53 + wide / 2, 4 + y, 1, 1, INK); }
  r(0, 29, 108, 3, INK); box(r, 80, 4, 10, 22, "#A04F3C");
  box(r, 10, 52, 44, 30, "#DCEBFF"); r(11, 66, 42, 2, DARK_WOOD); r(31, 53, 2, 28, DARK_WOOD);
  [PINK, GOLD, LIGHT_BLUE, WISTERIA, CORAL, WHITE].forEach((c, i) => { const x = 13 + i * 7; box(r, x, 59, 5, 7, c); box(r, x, 73, 5, 7, c); });
  box(r, 68, 56, 24, 36, DARK_WOOD); box(r, 71, 60, 18, 18, "#DCEBFF"); r(79, 61, 2, 16, DARK_WOOD); r(85, 80, 3, 3, GOLD);
  oval(g, 54, 14, 6, 6, INK); oval(g, 54, 14, 5, 5, "#DCEBFF"); r(52, 11, 2, 3, WHITE);
});
/** The rail that the glass maker's wind chimes hang from. */
const chimes = () => make(52, 32, (_, r) => {
  r(0, 0, 52, 3, INK); r(2, 2, 3, 30, DARK_WOOD); r(47, 2, 3, 30, DARK_WOOD);
});
const boathouse = (wall: string, roof: string, door: boolean) => make(72, 62, (_, r) => {
  box(r, 4, 24, 64, 38, wall); for (let x = 10; x < 66; x += 7) r(x, 25, 1, 36, "rgba(42,28,24,.3)");
  for (let y = 0; y < 24; y++) { const wide = 24 + y * 2.1; r(36 - wide / 2, 2 + y, wide, 1, y % 5 === 4 ? COCOA : roof); r(36 - wide / 2, 2 + y, 1, 1, INK); r(35 + wide / 2, 2 + y, 1, 1, INK); }
  r(0, 25, 72, 3, INK); box(r, 28, 10, 16, 10, CREAM); r(35, 11, 2, 8, DARK_WOOD);
  if (door) { box(r, 26, 34, 22, 28, DARK_WOOD); r(29, 37, 7, 12, BLUE); r(38, 37, 7, 12, BLUE); box(r, 9, 36, 13, 12, "#FFE0A8"); box(r, 52, 36, 13, 12, "#FFE0A8"); }
  else { box(r, 12, 34, 48, 28, "#3A2C3C"); box(r, 20, 48, 32, 10, WOOD); r(24, 45, 24, 4, DARK_WOOD); r(22, 52, 28, 2, RED); }
});
const lighthouse = () => make(40, 108, (_, r) => {
  r(18, 0, 4, 6, INK); box(r, 10, 5, 20, 8, RED); box(r, 11, 12, 18, 16, GOLD); r(15, 14, 10, 11, WHITE); r(20, 13, 1, 14, DARK_GOLD); box(r, 6, 27, 28, 6, INK);
  for (let x = 8; x < 34; x += 5) r(x, 23, 1, 4, INK);
  for (let y = 33; y < 106; y++) { const grow = Math.floor((y - 33) / 14); r(11 - grow, y, 18 + grow * 2, 1, INK); r(12 - grow, y, 16 + grow * 2, 1, Math.floor((y - 33) / 14) % 2 ? RED : WHITE); }
  r(8, 106, 24, 2, INK); box(r, 14, 90, 12, 18, DARK_WOOD); r(22, 99, 2, 2, GOLD); box(r, 17, 56, 7, 8, LIGHT_BLUE);
});
const isleShrine = () => make(60, 52, (_, r) => {
  box(r, 10, 24, 40, 28, CREAM); for (const x of [11, 44]) box(r, x, 25, 5, 27, RED);
  box(r, 22, 32, 16, 20, COCOA); r(29, 33, 2, 18, GOLD);
  for (let y = 0; y < 20; y++) { const wide = 28 + y * 1.6; r(30 - wide / 2, 6 + y, wide, 1, y % 4 === 3 ? DARK_CORAL : CORAL); r(30 - wide / 2, 6 + y, 1, 1, INK); r(29 + wide / 2, 6 + y, 1, 1, INK); }
  box(r, 16, 2, 28, 6, GOLD); r(2, 25, 56, 3, INK); r(16, 28, 28, 2, "#E8C9A0"); for (const x of [20, 36]) r(x, 30, 3, 4, WHITE);
});
const seaGate = () => make(70, 62, (_, r) => {
  r(0, 0, 70, 5, INK); r(2, 3, 66, 6, RED); r(2, 3, 66, 2, "#F06A7B"); r(6, 17, 58, 5, INK); r(7, 18, 56, 3, RED);
  for (const x of [14, 49]) { r(x, 9, 8, 50, INK); r(x + 1, 9, 6, 49, RED); r(x + 1, 9, 2, 49, "#F06A7B"); }
  for (const x of [6, 58]) { r(x, 34, 6, 25, INK); r(x + 1, 34, 4, 24, DARK_CORAL); r(x + 4, 40, 6, 2, DARK_CORAL); }
  box(r, 30, 8, 10, 10, COCOA); r(32, 10, 6, 6, GOLD);
  r(2, 58, 66, 1, WHITE); r(10, 61, 20, 1, LIGHT_BLUE); r(44, 60, 18, 1, LIGHT_BLUE);
});
const rowboat = (c: string) => make(40, 20, (g, r) => {
  oval(g, 20, 10, 19, 8, INK); oval(g, 20, 9, 17.5, 6.5, c); oval(g, 20, 9, 14, 4, DARK_WOOD); r(13, 6, 3, 7, WOOD); r(25, 6, 3, 7, WOOD); r(2, 18, 30, 1, WHITE);
});
/** A home by the sea: no one answers this door. */
const home = (wall: string, roof: string) => make(68, 60, (_, r) => {
  box(r, 5, 26, 58, 34, wall); for (let y = 0; y < 26; y++) { const wide = 44 + y; r(34 - wide / 2, 2 + y, wide, 1, y % 5 === 4 ? COCOA : roof); r(34 - wide / 2, 2 + y, 1, 1, INK); r(33 + wide / 2, 2 + y, 1, 1, INK); }
  r(0, 27, 68, 2, INK); box(r, 40, 34, 16, 26, DARK_WOOD); for (let x = 43; x < 55; x += 3) r(x, 35, 1, 24, COCOA); box(r, 11, 36, 20, 14, "#FFE0A8"); r(20, 37, 1, 12, DARK_WOOD); r(12, 43, 18, 1, DARK_WOOD); box(r, 10, 51, 22, 4, WOOD);
});
const fishRack = () => make(48, 30, (g, r) => {
  r(2, 2, 3, 28, DARK_WOOD); r(43, 2, 3, 28, DARK_WOOD); r(0, 4, 48, 2, INK); r(0, 16, 48, 2, INK);
  for (const y of [6, 18]) for (let x = 7; x < 40; x += 8) { oval(g, x + 3, y + 4, 3, 5, INK); oval(g, x + 3, y + 4, 2, 4, y > 10 ? "#E8C9A0" : "#C6D8F8"); r(x + 3, y + 1, 1, 1, INK); }
});
const pots = () => make(34, 22, (g, r) => { for (const [x, y] of [[8, 15], [25, 15], [17, 8]]) { oval(g, x, y, 8, 6.5, INK); oval(g, x, y, 7, 5.5, "#C87848"); oval(g, x, y - 3, 4, 2, INK); r(x - 5, y, 2, 2, "#E8A878"); } });
const crate = () => make(22, 18, (g, r) => { box(r, 0, 5, 22, 13, WOOD); r(1, 11, 20, 1, DARK_WOOD); for (const x of [5, 11, 17]) { oval(g, x, 5, 4, 2.5, INK); oval(g, x, 5, 3, 1.5, "#C6D8F8"); } });

/* ── The hill ── */
function paintHill(g: CanvasRenderingContext2D, r: Draw) {
  meadow(r, 3200, 0, 600, 620);
  // The hill itself: two steps of pale rock behind the shrine.
  r(3200, 46, 286, 102, "#DCCEFC");
  for (let i = 0; i < 500; i++) r(3200 + ((i * 97) % 284), 46 + ((i * 41) % 100), 2, 1, i % 2 ? "#C6B0F8" : "#EEE5FF");
  r(3486, 46, 4, 104, "#8D70D6");
  r(3200, 140, 290, 18, "#A39699"); r(3200, 140, 290, 3, "#F0E6DE"); r(3200, 157, 290, 2, INK);
  for (let x = 3204; x < 3486; x += 17) { r(x, 143, 1, 8, "#857A80"); r(x + 8, 150, 1, 7, "#857A80"); }
  // Stairs.
  for (let y = 140; y < 160; y += 4) { r(TUNNEL - 16, y, 32, 4, "#E4D5CA"); r(TUNNEL - 16, y + 3, 32, 1, "#857A80"); }
  const path = (x: number, y: number, w: number, h: number) => { r(x, y, w, h, "#E4D5CA"); for (let i = 0; i < (w * h) / 40; i++) r(x + ((i * 37) % (w - 3)), y + ((i * 23) % (h - 2)), 3, 2, i % 2 ? "#D8C5B8" : "#F0E6DE"); };
  path(TUNNEL - 13, 118, 26, 22); path(TUNNEL - 13, 112, 92, 20); path(TUNNEL - 13, 158, 26, 78);
  path(TUNNEL - 13, 258, 26, 352); path(TUNNEL - 13, 590, 260, 22);
  // Fallen maple leaves along the gates.
  for (let i = 0; i < 260; i++) r(3206 + ((i * 29) % 72), 270 + ((i * 61) % 320), 2, 2, i % 3 ? CORAL : GOLD);
  // The deer park: bare, trodden ground.
  r(3282, 288, 190, 264, "#E8D3A0");
  for (let i = 0; i < 700; i++) r(3284 + ((i * 71) % 184), 290 + ((i * 43) % 258), 2, 1, i % 2 ? "#D8BF88" : "#F4E4BC");
  path(3440, 430, 46, 22);
  oval(g, 3330, 510, 26, 12, "#8D70D6"); oval(g, 3330, 510, 23, 10, BLUE); r(3318, 507, 12, 2, LIGHT_BLUE);
  // The farm yard and the flower fields.
  r(3522, 372, 190, 34, "#E8D3A0"); path(3514, 396, 280, 18);
  const field = (x0: number, y0: number, w: number, h: number, petal: string, light: string) => {
    r(x0 - 2, y0 - 2, w + 4, h + 4, "#A87F56"); r(x0, y0, w, h, "#B98E64");
    for (let y = y0 + 3, row = 0; y < y0 + h - 3; y += 8, row++) {
      r(x0, y + 4, w, 2, DARK_WOOD);
      for (let x = x0 + 2 + (row % 2) * 3; x < x0 + w - 4; x += 6) { r(x, y, 4, 4, petal); r(x + 1, y - 1, 2, 2, light); r(x + 1, y + 1, 1, 1, COCOA); }
    }
  };
  field(3524, 424, 82, 80, WISTERIA, LILAC); field(3616, 424, 82, 80, GOLD, "#FFE9A8"); field(3708, 424, 82, 80, DEEP_PINK, PINK);
  field(3524, 520, 128, 80, CORAL, "#FFC2A8"); field(3662, 520, 128, 80, WHITE, PINK);
  // The viewing place in the north-east.
  r(3526, 138, 260, 70, "#F0E6DE");
  for (let y = 138; y < 208; y += 10) for (let x = 3526 + ((y / 10) % 2) * 5; x < 3776; x += 20) r(x, y, 10, 10, "#E4D5CA");
  path(3600, 206, 30, 30);
}

function buildHill(w: World) {
  const thing = (img: HTMLCanvasElement, x: number, base: number, bw = 0, bh = 0, fade = false) => w.add(img, x, base, bw ? [bw, bh] : undefined, fade);
  // The cliff, open only at the stairs.
  w.block(3200, 142, TUNNEL - 15, 156); w.block(TUNNEL + 15, 142, 3484, 156);
  // The shrine on the hill.
  thing(shrineHall(), 3320, 112, 80, 26, true);
  w.door(3320, 113, "こんこん じんじゃ", { room: "east3-shrine", title: "Konkon Shrine", romaji: "konkon jinja", note: "A little fox shrine on the hill." });
  thing(foxArt(1), 3264, 130, 12, 6); thing(foxArt(-1), 3376, 130, 12, 6);
  w.light(3320, 104, 40);
  const lantern = art(stoneLantern());
  for (const [x, y] of [[3408, 134], [3450, 134], [3214, 176], [3268, 176], [3214, 232], [3268, 232], [3214, 600]]) { thing(lantern, x, y, 8, 4); w.light(x, y - 9, 28); }
  for (const [x, y] of [[3420, 80], [3462, 104], [3212, 96], [3450, 68], [3390, 62]]) w.tree("maple", x, y);
  for (const [x, y] of [[3300, 208], [3340, 188], [3390, 214], [3440, 190], [3466, 222]]) w.tree(x % 40 ? "ginkgo" : "maple", x, y);
  // The long tunnel of red gates, above and below the road.
  const gate = gateArt();
  const gates = [182, 198, 214, 230];
  for (let y = 296; y <= 584; y += 16) gates.push(y);
  for (const y of gates) w.add(gate, TUNNEL, y, undefined, true, true);
  for (const [y0, y1] of [[170, 232], [280, 584]]) { w.block(TUNNEL - 18, y0, TUNNEL - 13, y1); w.block(TUNNEL + 13, y0, TUNNEL + 18, y1); }
  for (const y of [320, 400, 480, 560]) w.light(TUNNEL, y - 20, 34);
  for (const y of [300, 366, 432, 498, 566]) { w.tree("maple", 3207, y); w.tree(y % 4 ? "blossom" : "ginkgo", 3271, y + 26); }

  // The deer park, fenced, with its gate on the road side.
  const top = fence(190), low = fence(190);
  thing(top, 3377, 292); w.block(3282, 286, 3472, 292);
  thing(low, 3377, 556); w.block(3282, 550, 3472, 556);
  thing(fenceUp(264), 3284, 556); w.block(3281, 288, 3287, 556);
  thing(fenceUp(140), 3470, 428); w.block(3467, 288, 3473, 428);
  thing(fenceUp(100), 3470, 556); w.block(3467, 458, 3473, 556);
  w.house({ style: "hut", wall: CREAM, roof: "#C9A06E", shade: "#8F6A4A", light: "#E4C28E", noren: DARK_CORAL, wide: 86, sign: "しかの ひろば" }, 3420, 368,
    { room: "east3-deer", title: "The deer park hut", romaji: "shika no hiroba", note: "Deer crackers are sold here." });
  const deer: [number, number, 1 | -1, boolean, boolean?][] = [[3312, 340, 1, true], [3346, 376, -1, false, true], [3316, 446, 1, false], [3420, 432, -1, true], [3390, 496, 1, false, true], [3442, 530, -1, false], [3364, 528, -1, false]];
  for (const [x, y, way, antlers, bow] of deer) thing(deerArt(way, antlers, bow), x, y, 18, 6);
  for (const [x, y] of [[3305, 402], [3440, 490]]) w.tree("blossom", x, y);
  thing(art(pine()), 3300, 544, 8, 5, true);
  w.sign(3462, 470, "しかに ごちゅうい", "Watch out for the deer. They love crackers and paper.");
  w.person("fujita", "Deer keeper", 3394, 392, [
    ["しかせんべいは こやで うって います。", "Shika senbei wa koya de utte imasu.", "Deer crackers are sold at the hut."],
    ["しかは かわいいけど、かむから きを つけてね。", "Shika wa kawaii kedo, kamu kara ki o tsukete ne.", "The deer are cute, but they bite, so watch out."]]);
  w.person("tourist", "Walker", 3380, 602, [["この とりい、ながいですねえ。", "Kono torii, nagai desu nee.", "These gates just go on and on."]], [3300, 3465]);
  w.person("miko", "Shrine helper", 3384, 118, [
    ["ようこそ おまいり くださいました。", "Youkoso omairi kudasaimashita.", "Welcome, and thank you for visiting the shrine."],
    ["おまもりは なかに あります。", "Omamori wa naka ni arimasu.", "The charms are inside."]]);

  // The thatched farmhouse and its yard.
  thing(thatched(), 3602, 376, 108, 34, true);
  w.door(3618, 377, "かやぶきの いえ", { room: "east3-farm", title: "The thatched farmhouse", romaji: "kayabuki no ie", note: "An old farmhouse with a thick straw roof." });
  w.light(3602, 358, 40);
  thing(persimmons(), 3526 + 6, 364, 40, 5, true);
  thing(hay(), 3672, 300, 18, 8); thing(hay(), 3692, 312, 18, 8); thing(hay(), 3530, 300, 18, 8);
  w.house({ style: "tiled", wall: "#FFE6EC", roof: "#AE98DC", shade: "#654F9C", light: "#C9B6EF", noren: DEEP_PINK, wide: 84, sign: "はなの こや" }, 3744, 378,
    { room: "east3-flower", title: "The flower hut", romaji: "hana no koya", note: "Make a bunch of flowers, or help with orders." });
  for (const [x, y] of [[3528, 290], [3660, 270], [3784, 280]]) w.tree("ginkgo", x, y);
  thing(scarecrow(), 3656, 516, 6, 4); thing(scarecrow(), 3612, 420, 6, 4);
  w.person("florist", "Flower grower", 3706, 514, [
    ["むらさき、きいろ、ピンク。きれいでしょ？", "Murasaki, kiiro, pinku. Kirei desho?", "Purple, yellow, pink. Pretty, right?"],
    ["はなの こやで はなたばが つくれますよ。", "Hana no koya de hanataba ga tsukuremasu yo.", "You can make a bouquet at the flower hut."]], [3530, 3780]);
  w.person("matsuda", "Farmer", 3560, 398, [
    ["この やねは かやで できて います。", "Kono yane wa kaya de dekite imasu.", "This roof is made of thatch grass."],
    ["なかは あたたかいですよ。どうぞ。", "Naka wa atatakai desu yo. Douzo.", "It is warm inside. Please come in."]]);
  w.sign(3530, 418, "いろはな ばたけ", "Iroha flower fields. Please walk on the paths.");

  // The viewing place: wisteria, tea umbrellas and deer that wandered off.
  thing(trellis(), 3566, 148, 62, 6, true); thing(trellis(), 3742, 148, 62, 6, true);
  thing(umbrella(), 3650, 166, 40, 8, true); thing(umbrella(), 3706, 192, 40, 8, true);
  for (const [x, y] of [[3528, 92], [3570, 70], [3612, 96], [3656, 68], [3700, 92], [3744, 70], [3786, 100], [3790, 160]]) w.tree(x % 3 ? "blossom" : "wisteria", x, y);
  thing(deerArt(-1, true), 3580, 196, 18, 6); thing(deerArt(1, false, true), 3756, 222, 18, 6);
  for (const x of [3540, 3672, 3786]) { thing(lantern, x, 224, 8, 4); w.light(x, 215, 30); }
  w.person("painter", "Painter", 3610, 188, [["ここから おかが よく みえます。", "Koko kara oka ga yoku miemasu.", "You can see the hill well from here."]]);
  w.sign(3530, 232, "こもれび の おか", "Komorebi Hill: the gates, the shrine and the deer are to the west.");
  const lamp = art(streetLamp());
  for (const [x, y] of [[3478, 300], [3522, 470], [3478, 570], [3522, 604]]) { thing(lamp, x, y, 6, 4); w.light(x, y - 26, 44); }
}
/* ── The bay ── */
function paintBay(g: CanvasRenderingContext2D, r: Draw) {
  meadow(r, 3200, 620, 600, 700);
  // Stone lanes in the old port.
  const paving = (x: number, y: number, wide: number, high: number) => {
    r(x, y, wide, high, "#E4D5CA");
    for (let j = 0; j < high; j += 10) for (let i = (j / 10) % 2 ? 0 : -8; i < wide; i += 16) { const from = Math.max(0, i), to = Math.min(wide, i + 15); if (to > from) { r(x + from, y + j, to - from, Math.min(9, high - j), (i + j) % 3 ? "#D8C5B8" : "#F0E6DE"); } }
  };
  paving(3240, 764, 182, 22); paving(3240, 904, 182, 22); paving(3380, 660, 40, 330); paving(3452, 660, 34, 330);
  paving(3514, 704, 286, 22); paving(3514, 838, 286, 22); paving(3514, 950, 286, 34);
  // The canal, with its stone sides and two little bridges.
  const { x, w, top, end, bridges } = CANAL;
  r(x - 4, top - 4, w + 8, end - top + 8, "#857A80"); r(x, top, w, end - top, BLUE); r(x, top, 4, end - top, "#3D5FB0");
  for (let y = top + 8; y < end - 6; y += 13) r(x + 6 + ((y * 7) % 12), y, 6, 1, LIGHT_BLUE);
  r(x, end - 8, w, 8, "#3A2C3C");
  for (const at of bridges) {
    r(x - 7, at - 13, w + 14, 27, DARK_WOOD);
    for (let i = x - 5; i < x + w + 5; i += 6) r(i, at - 11, 5, 23, WOOD);
    r(x - 7, at - 13, w + 14, 3, RED); r(x - 7, at + 11, w + 14, 3, RED);
  }
  // Sand, then the sea.
  r(3200, 1026, 600, SHORE - 1026, "#FFE3B8");
  for (let i = 0; i < 500; i++) r(3200 + ((i * 89) % 598), 1028 + ((i * 31) % (SHORE - 1032)), 2, 1, i % 2 ? "#F2CB98" : "#FFF3DC");
  r(3200, SHORE, 600, 1320 - SHORE, BLUE); r(3200, SHORE, 600, 4, WHITE); r(3200, SHORE + 4, 600, 4, LIGHT_BLUE); r(3200, 1262, 600, 58, "#3D5FB0");
  for (let i = 0; i < 240; i++) r(3200 + ((i * 101) % 590), SHORE + 14 + ((i * 47) % 200), 6, 1, i % 3 ? LIGHT_BLUE : "#C6D8F8");
  // The long bridge to the island.
  const { x: bx } = BRIDGE;
  r(bx - 15, BRIDGE.top, 30, BRIDGE.end - BRIDGE.top, DARK_WOOD);
  for (let y = BRIDGE.top; y < BRIDGE.end - 4; y += 6) { r(bx - 12, y, 24, 5, WOOD); r(bx - 12, y, 24, 1, "#D9A875"); }
  for (const side of [bx - 15, bx + 11]) { r(side, BRIDGE.top, 4, BRIDGE.end - BRIDGE.top, RED); for (let y = BRIDGE.top; y < BRIDGE.end; y += 20) { r(side - 1, y, 6, 6, INK); r(side, y + 1, 4, 3, GOLD); } }
  // The island: rock, sand and a few shells.
  oval(g, ISLE.x, ISLE.y + 4, 72, 44, LIGHT_BLUE); oval(g, ISLE.x, ISLE.y + 2, 66, 40, "#857A80"); oval(g, ISLE.x, ISLE.y, 62, 36, STONE); oval(g, ISLE.x, ISLE.y - 1, 56, 32, "#FFE3B8");
  for (let i = 0; i < 40; i++) r(ISLE.x - 44 + ((i * 37) % 88), ISLE.y - 20 + ((i * 23) % 42), 2, 2, i % 3 ? PINK : WHITE);
  // Reflection of the gate in the water.
  for (let y = 0; y < 26; y += 4) { r(3402 - (y % 8), 1248 + y, 8, 2, DARK_CORAL); r(3436 + (y % 8), 1248 + y, 8, 2, DARK_CORAL); }
  // The boat deck.
  r(DECK.x0, SHORE - 4, DECK.x1 - DECK.x0, DECK.end - SHORE + 4, DARK_WOOD);
  for (let y = SHORE - 4; y < DECK.end - 4; y += 7) r(DECK.x0 + 3, y, DECK.x1 - DECK.x0 - 6, 6, WOOD);
  for (let px = DECK.x0 + 4; px < DECK.x1; px += 24) r(px, DECK.end, 5, 8, COCOA);
  // The stone breakwater of the lighthouse.
  r(MOLE.x0, SHORE - 4, MOLE.x1 - MOLE.x0, MOLE.end - SHORE + 4, "#857A80");
  for (let y = SHORE - 2, row = 0; y < MOLE.end - 6; y += 11, row++) for (let px = MOLE.x0 + 3 - (row % 2) * 8; px < MOLE.x1 - 4; px += 18) { const from = Math.max(px, MOLE.x0 + 3), to = Math.min(px + 17, MOLE.x1 - 3); if (to - from > 2) { r(from, y, to - from, 10, STONE); r(from, y, to - from, 2, "#E4D5CA"); } }
  oval(g, 3752, 1256, 40, 22, "#857A80"); oval(g, 3752, 1252, 36, 18, STONE);
}

function buildBay(w: World) {
  const thing = (img: HTMLCanvasElement, x: number, base: number, bw = 0, bh = 0, fade = false) => w.add(img, x, base, bw ? [bw, bh] : undefined, fade);
  const flat = (img: HTMLCanvasElement, x: number, base: number) => w.add(img, x, base, undefined, false, true);
  const cat = (coat: CatCoat, x: number, y: number, asleep = false) => w.add(catArt(coat, asleep), x, y, [10, 4]);
  // The canal cannot be walked in, except over the bridges.
  let from = CANAL.top - 4;
  for (const at of CANAL.bridges) { w.block(CANAL.x - 2, from, CANAL.x + CANAL.w + 2, at - 11); from = at + 12; }
  w.block(CANAL.x - 2, from, CANAL.x + CANAL.w + 2, CANAL.end + 4);
  // The sea: open only on the bridge, the island, the deck and the breakwater.
  const bridgeL = BRIDGE.x - 10, bridgeR = BRIDGE.x + 10;
  w.block(3200, SHORE + 6, bridgeL, ISLE.y - 30); w.block(bridgeR, SHORE + 6, DECK.x0 + 2, ISLE.y - 30);
  w.block(3200, ISLE.y - 30, ISLE.x - 50, 1320); w.block(ISLE.x + 50, ISLE.y - 30, DECK.x0 + 2, 1320);
  w.block(ISLE.x - 50, ISLE.y + 28, ISLE.x + 50, 1320);
  w.block(DECK.x0 + 2, DECK.end - 2, DECK.x1 - 2, 1320);
  w.block(DECK.x1 - 2, SHORE + 6, MOLE.x0 + 3, 1320);
  w.block(MOLE.x0 + 3, MOLE.end - 6, MOLE.x1 - 3, 1320); w.block(MOLE.x1 - 3, SHORE + 6, 3800, 1320);

  // The glass shop by the canal.
  thing(glassShop(), 3312, 758, 98, 30, true);
  w.door(3338, 759, "ガラス こうぼう", { room: "east3-glass", title: "The glass studio", romaji: "garasu koubou", note: "Blow your own glass here." });
  w.sign(3366, 792, "ガラス こうぼう", "The glass studio. Make a wind chime or a glass.");
  thing(chimes(), 3252, 796, 48, 4, true);
  [PINK, LIGHT_BLUE, GOLD, WISTERIA, CORAL].forEach((c, i) => w.add(glassArt(c, "bell"), 3234 + i * 9, 786 + (i % 2) * 3 + 0.5, undefined, false, true));
  w.light(3312, 744, 40);
  // The cats' house.
  w.house({ style: "old", wall: "#FFF0E0", roof: "#D9553A", shade: "#8F2F20", light: "#FF7F5C", noren: DARK_WISTERIA, wide: 96, sign: "ねこの やど" }, 3300, 900,
    { room: "east3-cats", title: "The cats' inn", romaji: "neko no yado", note: "A house full of cats." });
  cat("mike", 3244, 906); cat("tora", 3362, 896, true); cat("kuro", 3262, 934); cat("shiro", 3408, 918); cat("hai", 3300, 812, true); cat("tora", 3466, 800); cat("kuro", 3406, 700, true);
  for (const [x, y] of [[3404, 690], [3466, 760], [3404, 850], [3466, 940]]) w.tree("wisteria", x, y);
  for (const [x, y] of [[3214, 660], [3252, 646], [3292, 664], [3340, 650], [3212, 724], [3214, 870]]) w.tree(x % 4 ? "blossom" : "ginkgo", x, y);
  for (const [x, y] of [[3230, 972], [3268, 980], [3350, 972], [3392, 978]]) thing(x % 4 ? pots() : crate(), x, y, 18, 6);

  // Homes of the fishing town, with fish drying and cats on watch.
  thing(home("#FFF3DC", "#4F7BD9"), 3556, 702, 58, 24, true); thing(home("#F3DCC0", "#75645C"), 3640, 696, 58, 24, true); thing(home("#E4ECFA", "#D9553A"), 3740, 702, 58, 24, true);
  thing(home("#FFE6EC", "#654F9C"), 3600, 836, 58, 24, true); thing(home(CREAM, "#9B5A3C"), 3754, 836, 58, 24, true);
  thing(fishRack(), 3686, 776, 44, 5); thing(fishRack(), 3542, 794, 44, 5); thing(fishRack(), 3684, 830, 44, 5);
  thing(rowboat(CORAL), 3764, 786, 36, 8); thing(rowboat(LIGHT_BLUE), 3720, 920, 36, 8);
  thing(pots(), 3548, 898, 30, 8); thing(crate(), 3580, 910, 20, 8); thing(crate(), 3600, 896, 20, 8); thing(pots(), 3652, 936, 30, 8); thing(fishRack(), 3770, 924, 44, 5);
  cat("shiro", 3632, 740, true); cat("mike", 3700, 800); cat("hai", 3576, 868); cat("kuro", 3746, 884, true); cat("tora", 3620, 932);
  for (const [x, y] of [[3534, 758], [3776, 746], [3536, 940], [3688, 900]]) w.tree(x % 4 ? "maple" : "blossom", x, y);
  thing(art(vending()), 3536, 980, 16, 9); w.light(3536, 966, 24); thing(art(postbox()), 3780, 980, 10, 6);
  w.person("granny", "Cat granny", 3330, 934, [
    ["この まちは ねこが おおいですよ。", "Kono machi wa neko ga ooi desu yo.", "There are many cats in this town."],
    ["ふなごやで さかなが つれます。ねこは さかなが だいすきです。", "Funagoya de sakana ga tsuremasu. Neko wa sakana ga daisuki desu.", "You can catch fish at the boathouse. Cats love fish."]]);
  w.person("nami", "Glass maker", 3376, 790, [["ふうりんの おと、すずしいねえ。", "Fuurin no oto, suzushii nee.", "The sound of a wind chime is so cooling."]]);
  w.person("student", "Student", 3660, 874, [["あ、いい におい。さかなかな？", "A, ii nioi. Sakana kana?", "Mm, something smells good. Fish, maybe?"]], [3540, 3760]);

  // The beach.
  for (const x of [3226, 3362, 3492]) thing(art(parasol()), x, 1076, 6, 4, true);
  for (const x of [3214, 3420, 3704]) thing(art(pine()), x, 1052, 8, 5, true);
  thing(rowboat(WHITE), 3452, 1090, 36, 8);
  const lamp = art(streetLamp()), lantern = art(stoneLantern());
  for (const x of [3254, 3394, 3512, 3790]) { thing(lamp, x, 1040, 6, 4); w.light(x, 1014, 46); }
  for (const x of [3280, 3320]) { thing(lantern, x, 1098, 8, 4); w.light(x, 1089, 28); }
  cat("mike", 3248, 1088, true); cat("shiro", 3530, 1066);
  w.person("linh", "Linh", 3380, 1060, [["しまの じんじゃ、いって みない？", "Shima no jinja, itte minai?", "Wanna go see the shrine on the island?"]], [3230, 3500]);
  w.sign(3332, 1092, "ねこしま はし", "The bridge to Cat Island.");
  w.sign(3470, 1052, "しおねこ はま", "Salt Cat Bay: cats, boats and the sea.");

  // The island shrine and the gate in the water.
  thing(isleShrine(), ISLE.x, ISLE.y + 4, 44, 18, true);
  w.door(ISLE.x, ISLE.y + 5, "ねこしま じんじゃ", { room: "east3-island", title: "Cat Island Shrine", romaji: "nekoshima jinja", note: "A small shrine in the sea." });
  w.light(ISLE.x, ISLE.y - 6, 44);
  thing(lantern, ISLE.x - 40, ISLE.y + 14, 8, 4); thing(lantern, ISLE.x + 40, ISLE.y + 14, 8, 4); w.light(ISLE.x - 40, ISLE.y + 5, 26); w.light(ISLE.x + 40, ISLE.y + 5, 26);
  cat("kuro", ISLE.x - 38, ISLE.y - 8);
  flat(seaGate(), 3424, 1246);
  flat(rowboat(GOLD), 3232, 1180); flat(rowboat(CORAL), 3492, 1150); flat(rowboat(WHITE), 3640, 1270);

  // Boathouses over the water.
  thing(boathouse("#A87F56", "#75645C", true), 3588, 1146, 64, 26, true);
  thing(boathouse("#8F6A4A", "#4B4470", false), 3658, 1140, 58, 26, true);
  w.door(3589, 1147, "ふなごや", { room: "east3-boat", title: "The boathouse", romaji: "funagoya", note: "Fishing from the boathouse." });
  w.light(3588, 1134, 36);
  thing(crate(), 3548, 1176, 20, 8); thing(pots(), 3666, 1176, 30, 8); cat("hai", 3626, 1176);
  // The lighthouse at the end of the breakwater.
  thing(lighthouse(), 3752, 1248, 28, 14, true);
  w.door(3752, 1249, "とうだい", { room: "east3-light", title: "The lighthouse", romaji: "toudai", note: "Climb to the lamp at the top." });
  w.light(3752, 1160, 90);
  w.person("fisher", "Old fisher", 3736, 1130, [
    ["とうだいの うえから うみが よく みえるよ。", "Toudai no ue kara umi ga yoku mieru yo.", "You can see the sea well from the top of the lighthouse."],
    ["きょうは なみ、しずかだねえ。", "Kyou wa nami, shizuka da nee.", "Waves are calm today, huh."]]);
}

export const areas: Area[] = [
  {
    name: "Komorebi Hill", ja: "こもれび の おか", box: [3200, 0, 3800, 620], go: { x: 3500, y: 420 },
    letter: { kana: "し", x: 3362, y: 82 },
    paint: paintHill, build: buildHill, rooms: hillRooms,
  },
  {
    name: "Salt Cat Bay", ja: "しおねこ はま", box: [3200, 620, 3800, 1320], go: { x: 3500, y: 1008 },
    letter: { kana: "ま", x: 3328, y: 1246 },
    paint: paintBay, build: buildBay, rooms: bayRooms,
  },
];
