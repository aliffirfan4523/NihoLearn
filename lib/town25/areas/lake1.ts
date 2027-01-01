/** Lake Country: the mountain over Mirror Lake to the north, golden bamboo and the long bridge to the south. All names are made up. */
import { lanes } from "../lanes";
import { meadow } from "./meadow";
import type { Area, World } from "./api";
import { BLUE, CORAL, DARK_CORAL, DARK_WISTERIA, DARK_WOOD, GOLD, INK, LIGHT_BLUE, PINK, STONE, WHITE, WOOD, art, type Draw } from "../rooms/api";
import { benchArt, oval } from "../rooms/places-kit";
import { stoneLantern, streetLamp } from "@/lib/street/town-art";
import * as A from "./lake1-art";
import { bambooRooms, lakeRooms } from "./lake1-rooms";
import { VOICED } from "./lake1-voices";

const X = 7400, MID = 7700;
const LAKE = { x: 7530, y: 440, rx: 112, ry: 112 };
const RIVER = { top: 1070, bottom: 1168 };

const specks = (r: Draw, x: number, y: number, w: number, h: number, base: string, a: string, b: string) => {
  r(x, y, w, h, base);
  for (let i = 0; i < (w * h) / 90; i++) r(x + ((i * 97) % (w - 2)), y + ((i * 41) % (h - 1)), 2, 1, i % 2 ? a : b);
};

function paintLake(g: CanvasRenderingContext2D, r: Draw) {
  meadow(r, X, 156, 600, 464);
  specks(r, X, 0, 600, 620, "#D6C6FB", "#C6B0F8", "#EEE5FF");
  // Foothills under the mountain, with firs on them.
  for (const [x, rx, ry, c] of [[7430, 70, 40, "#B29BE6"], [7680, 90, 34, "#B29BE6"], [7985, 80, 46, "#B29BE6"], [7520, 80, 26, "#A68DDD"], [7850, 70, 24, "#A68DDD"]] as const) {
    g.save(); g.beginPath(); g.rect(X, 0, 600, 172); g.clip(); oval(g, x, 172, rx, ry, c); g.restore();
    for (let i = 0; i < 6; i++) { const fx = x - rx * 0.6 + ((i * 37) % (rx * 1.2)), fy = 168 - ((i * 13) % (ry * 0.6)); if (fx < X + 5 || fx > X + 594) continue; for (let k = 0; k < 5; k++) r(Math.round(fx - k), Math.round(fy - 9 + k * 2), k * 2 + 1, 2, "#6C55A8"); }
  }
  // Lavender in rows on both sides of the south road, and by the ropeway.
  for (const [x0, y0, w, rows] of [[7420, 624, 250, 1], [7740, 424, 240, 2], [7432, 258, 120, 3]] as const) {
    for (let row = 0; row < rows; row++) for (let x = x0; x < x0 + w - 6; x += 9) {
      const y = y0 + row * 12 + (x % 2);
      r(x, y + 3, 7, 3, "#8F74CF"); r(x + 1, y, 2, 4, "#7657B8"); r(x + 4, y - 1, 2, 4, "#A98BEB"); r(x + 1, y, 2, 1, "#EEE5FF");
    }
  }
  // A boardwalk all the way round the water.
  g.save(); g.beginPath(); g.rect(X, 0, 600, 620); g.clip();
  oval(g, LAKE.x, LAKE.y, LAKE.rx + 20, LAKE.ry + 20, "#7A4B3A"); oval(g, LAKE.x, LAKE.y, LAKE.rx + 18, LAKE.ry + 18, "#C08A5A");
  g.strokeStyle = "rgba(75,42,32,.45)"; g.lineWidth = 1;
  for (let a = 0; a < Math.PI * 2; a += 0.075) { g.beginPath(); g.moveTo(LAKE.x + Math.cos(a) * LAKE.rx, LAKE.y + Math.sin(a) * LAKE.ry); g.lineTo(LAKE.x + Math.cos(a) * (LAKE.rx + 19), LAKE.y + Math.sin(a) * (LAKE.ry + 19)); g.stroke(); }
  g.restore();
  oval(g, LAKE.x, LAKE.y, LAKE.rx + 7, LAKE.ry + 7, "#6E6070"); oval(g, LAKE.x, LAKE.y, LAKE.rx + 3, LAKE.ry + 3, STONE); oval(g, LAKE.x, LAKE.y, LAKE.rx - 2, LAKE.ry - 2, BLUE);
  // The mountain, upside down in the water.
  g.save(); g.beginPath(); g.ellipse(LAKE.x, LAKE.y, LAKE.rx - 3, LAKE.ry - 3, 0, 0, Math.PI * 2); g.clip();
  g.globalAlpha = 0.45; g.translate(LAKE.x, LAKE.y - 100); g.scale(1, -1); g.drawImage(A.mountain(200, 110), -100, -110); g.restore();
  for (let i = 0; i < 70; i++) r(LAKE.x - 90 + ((i * 71) % 170), LAKE.y - 80 + ((i * 29) % 160), 8, 1, i % 2 ? LIGHT_BLUE : "#3D5FB0");
  // A jetty, and lily pads in blossom.
  r(LAKE.x - 14, LAKE.y + 62, 28, 52, "#4B2A20"); for (let y = LAKE.y + 64; y < LAKE.y + 112; y += 6) r(LAKE.x - 12, y, 24, 5, "#C08A5A");
  for (const [dx, dy] of [[-70, 30], [-58, 44], [66, -10], [74, 8], [52, 58]]) { oval(g, LAKE.x + dx, LAKE.y + dy, 7, 4, "#A98BEB"); r(LAKE.x + dx, LAKE.y + dy - 4, 3, 4, "#4F7BD9"); r(LAKE.x + dx - 2, LAKE.y + dy - 2, 4, 3, "#FFC2CF"); }
  for (let i = 0; i < 300; i++) { const x = X + 4 + ((i * 89) % 590), y = 262 + ((i * 43) % 354); if (((x - LAKE.x) / LAKE.rx) ** 2 + ((y - LAKE.y) / LAKE.ry) ** 2 > 1.45) r(x, y, 2, 2, i % 3 ? PINK : WHITE); }
}

function buildLake(w: World) {
  const thing = (img: HTMLCanvasElement, x: number, base: number, bw = 0, bh = 0, fade = false) => w.add(img, x, base, bw ? [bw, bh] : undefined, fade);
  const lamp = art(streetLamp()), lantern = art(stoneLantern());
  // The mountain stands behind everything, on both sides of the sign.
  VOICED.forEach((who) => w.voiced(who));
  thing(A.mountain(260, 150), 7540, 150, 0, 0, true); w.block(X, 0, X + 600, 150);
  thing(A.mountain(130, 70), 7900, 130);
  // The water, in bands that follow the round shore.
  for (let dy = -LAKE.ry; dy < LAKE.ry; dy += 16) { const half = Math.round(LAKE.rx * Math.sqrt(1 - ((dy + 8) / LAKE.ry) ** 2)); w.block(LAKE.x - half, LAKE.y + dy, LAKE.x + half, LAKE.y + dy + 16); }
  w.add(A.swan(), 7500, 470, undefined, false, true); w.add(A.rowBoat(), 7570, 420, undefined, false, true);
  thing(A.boatHut("#4F7BD9"), 7640, 322, 56, 22, true);
  w.door(7640, 323, "ボート のりば", { room: "lake1-boats", title: "Boat landing", romaji: "booto noriba", note: "Row out on the lake, or pedal a swan." });
  w.light(7640, 305, 40);
  w.house({ style: "old", wall: "#FFF0E0", roof: "#D9553A", shade: "#8F2F20", light: "#FF7F5C", noren: DARK_WISTERIA, wide: 104, sign: "ほうとう や" }, 7810, 376,
    { room: "lake1-hoto", title: "Flat noodle house", romaji: "houtou ya", note: "Wide noodles simmered with vegetables, a dish of the lake country." });
  for (const x of [7930, 7970]) for (const y of [300, 352]) thing(A.vine(), x, y, 6, 4, true);
  w.house({ style: "hut", wall: "#FFF3DC", roof: "#7A4B3A", shade: "#4B2A20", light: "#C08A5A", noren: CORAL, wide: 84, sign: "ぶどうえん" }, 7790, 540,
    { room: "lake1-grapes", title: "Vineyard", romaji: "budouen", note: "Pick grapes and count the bunches. It pays." });
  for (const x of [7870, 7920, 7970]) { thing(A.vine(), x, 520, 6, 4, true); w.add(A.grapes(), x + 8, 500, undefined, false, true); thing(A.vine(), x, 580, 6, 4, true); }
  thing(A.ropeStation(), 7930, 210, 66, 20, true);
  w.door(7913, 211, "ロープウェイ", { room: "lake1-ropeway", title: "Ropeway", romaji: "roopuwei", note: "Ride up for the view of the mountain and the lake." });
  w.light(7920, 190, 46);
  w.sign(7740, 200, "かがみ こ", "Mirror Lake. On a still day the mountain shows twice.");
  for (const [x, y] of [[7420, 300], [7430, 360], [7420, 540], [7460, 600], [7540, 596], [7620, 590], [7740, 300], [7880, 320]]) w.tree("blossom", x, y);
  for (const [x, y] of [[7420, 200], [7460, 190], [7810, 190], [7850, 200]]) w.tree("maple", x, y);
  for (const [x, y] of [[7670, 300], [7726, 420], [7674, 540], [7726, 590]]) { thing(lamp, x, y, 6, 4); w.light(x, y - 26, 44); }
  for (const x of [7600, 7760]) { thing(lantern, x, 228, 8, 4); w.light(x, 219, 28); }
  const reeds = A.reeds();
  for (const [x, y] of [[7425, 452], [7436, 494], [7452, 522], [7630, 506], [7618, 370], [7442, 368], [7470, 340]]) w.add(reeds, x, y, undefined, false, true);
  for (const [x, y] of [[7480, 214], [7780, 292]]) { thing(A.lanternRope(100), x, y); w.block(x - 50, y - 4, x - 46, y); w.block(x + 46, y - 4, x + 50, y); for (const dx of [-25, 0, 25]) w.light(x + dx, y - 20, 18); }
  thing(A.parasolSeat(), 7462, 616, 34, 10, true);
  for (const [x, y] of [[7560, 602], [7748, 556]]) thing(benchArt(34, CORAL), x, y, 34, 6);
  w.person("tourist", "Traveller", 7746, 450, [["みて、やまが みずに うつってる。", "Mite, yama ga mizu ni utsutteru.", "Look, the mountain's reflected in the water."]], [7736, 7860]);
  w.person("painter", "Painter", 7652, 420, [["この やま、まいにち かいてるんです。", "Kono yama, mainichi kaiterun desu.", "I paint this mountain every day."]]);
  w.person("granny", "Old woman", 7600, 600, [["きょうは やまが よく みえるねえ。", "Kyou wa yama ga yoku mieru nee.", "You can see the mountain so well today."]], [7480, 7670]);
}

function paintBamboo(g: CanvasRenderingContext2D, r: Draw) {
  specks(r, X, 620, 600, 700, "#E8D9B0", "#D8C494", "#F4EACB");
  // The path through the grove.
  lanes(r, [[7420, 790, 266, 26], [7714, 790, 266, 26]], { edge: "#D8C5B8", base: "#E4D5CA", light: "#F0E6DE", dark: "#D8C5B8", tuft: "#A98BEB" });
  const { top, bottom } = RIVER;
  r(X, top - 6, 600, bottom - top + 12, "#857A80"); r(X, top, 600, bottom - top, BLUE); r(X, top, 600, 6, "#3D5FB0");
  for (let i = 0; i < 200; i++) r(X + ((i * 101) % 590), top + 10 + ((i * 47) % (bottom - top - 18)), 9, 1, i % 3 ? LIGHT_BLUE : "#3D5FB0");
  // Stones along both banks.
  for (let x = X + 8; x < X + 596; x += 23) for (const y of [top - 4, bottom + 4]) { if (x > 7470 && x < 7544) continue; const d = (x * 7) % 5; oval(g, x + d, y, 6 + (d % 3), 4, "#6E6070"); oval(g, x + d, y - 1, 5 + (d % 3), 3, STONE); }
  // Drifts of fallen leaves under the grove.
  for (let i = 0; i < 26; i++) { const x = X + 20 + ((i * 137) % 560), y = 650 + ((i * 61) % 300); oval(g, x, y, 16, 6, "rgba(255,185,56,.22)"); }
  // The long wooden bridge, on its many legs.
  for (let x = 7486; x < 7530; x += 20) r(x, bottom - 2, 4, 14, INK);
  r(7478, top - 14, 60, bottom - top + 28, DARK_WOOD); for (let y = top - 10; y < bottom + 10; y += 7) r(7482, y, 52, 6, WOOD);
  for (const x of [7478, 7534]) { r(x, top - 16, 4, bottom - top + 32, "#4B2A20"); for (let y = top - 16; y < bottom + 14; y += 18) r(x - 1, y, 6, 6, INK); }
  specks(r, X, bottom + 6, 600, 1320 - bottom - 6, "#D6C6FB", "#C6B0F8", "#EEE5FF");
  // Stepping stones down from the bridge, between beds of flowers.
  for (let y = bottom + 22, i = 0; y < 1310; y += 15, i++) { oval(g, 7508 + (i % 2 ? 5 : -5), y, 11, 6, "#8D8190"); oval(g, 7508 + (i % 2 ? 5 : -5), y - 1, 10, 5, "#D9CFD6"); }
  for (const [x0, petal] of [[7416, "#FFC2CF"], [7560, "#FFB938"], [7712, "#FF7F5C"], [7864, "#FFF3DC"]] as const) for (let i = 0; i < 40; i++) {
    const x = x0 + (i % 10) * 9 + ((i / 10) | 0) % 2 * 4, y = 1198 + ((i / 10) | 0) * 9;
    if (Math.abs(x - 7508) > 22 ) { r(x + 1, y + 3, 2, 3, "#7657B8"); r(x, y, 4, 4, petal); r(x + 1, y + 1, 2, 2, "#A98BEB"); }
  }
  for (let i = 0; i < 300; i++) r(X + 4 + ((i * 89) % 590), 640 + ((i * 43) % 330), 3, 1, i % 2 ? GOLD : "#C97F1E");
}

function buildBamboo(w: World) {
  const thing = (img: HTMLCanvasElement, x: number, base: number, bw = 0, bh = 0, fade = false) => w.add(img, x, base, bw ? [bw, bh] : undefined, fade);
  const lamp = art(streetLamp()), lantern = art(stoneLantern()), bamboo = A.bambooArt(), short = A.bambooArt(76);
  // The river is crossed only by the bridge.
  w.block(X, RIVER.top - 6, 7482, RIVER.bottom + 6); w.block(7534, RIVER.top - 6, X + 600, RIVER.bottom + 6);
  // The grove: two thick walls of bamboo along the path, with gaps left for the doors.
  for (let x = 7420; x <= 7980; x += 26) {
    if (x > 7640 && x < 7740) continue;
    const door = Math.abs(x - 7560) < 70 || Math.abs(x - 7850) < 70;
    if (!door) thing(x % 52 < 26 ? bamboo : short, x, 782, 16, 8, true);
    thing(x % 52 < 26 ? short : bamboo, x + 6, 700, 16, 8, true);
    thing(x % 52 < 26 ? bamboo : short, x + 3, 900, 16, 8, true);
  }
  const rail = A.fence(96), reeds = A.reeds();
  for (const x of [7472, 7628, 7792, 7928]) thing(rail, x, 840, 96, 5);
  thing(A.parasolSeat(), 7652, 846, 34, 8, true);
  for (const x of [7440, 7586, 7662, 7800, 7912, 7976]) w.add(reeds, x, RIVER.top - 4, undefined, false, true);
  for (const x of [7462, 7610, 7690, 7850, 7946]) w.add(reeds, x, RIVER.bottom + 22, undefined, false, true);
  w.house({ style: "hut", wall: "#F3DCC0", roof: "#C97F1E", shade: "#8F5A16", light: "#FFB938", noren: DARK_WISTERIA, wide: 92, sign: "たけかご こうぼう" }, 7560, 776,
    { room: "lake1-basket", title: "Bamboo basket workshop", romaji: "takekago koubou", note: "Weave a basket, step by step." });
  w.house({ style: "tiled", wall: "#FFF0E0", roof: "#AE98DC", shade: "#654F9C", light: "#C9B6EF", noren: DARK_CORAL, wide: 100, sign: "ゆどうふ" }, 7860, 776,
    { room: "lake1-tofu", title: "Hot tofu house", romaji: "yudoufu", note: "Take off your shoes and have hot tofu." });
  for (const x of [7440, 7640, 7760, 7960]) { thing(lantern, x, 808, 8, 4); w.light(x, 799, 30); }
  for (const x of [7482, 7530]) { thing(lantern, x, RIVER.top - 14, 8, 4); w.light(x, RIVER.top - 23, 30); }
  w.add(A.rowBoat(), 7640, 1140, undefined, false, true); w.add(A.rowBoat(), 7860, 1120, undefined, false, true);
  w.sign(7570, 1052, "つきわたり ばし", "Moon Crossing Bridge. A long wooden bridge over the river.");
  w.sign(7736, 830, "こがね ちくりん", "Golden Bamboo Grove. Listen to the leaves.");
  for (const x of [7436, 7600, 7660, 7780, 7840, 7900, 7970]) w.tree("maple", x, 1040 - ((x * 7) % 12));
  for (const x of [7430, 7500, 7600, 7700, 7800, 7900, 7970]) w.tree(x % 200 ? "blossom" : "maple", x, 1250 + ((x * 3) % 40));
  for (const x of [7430, 7560, 7640, 7800, 7960]) { thing(lamp, x, 970, 6, 4); w.light(x, 944, 40); }
  w.person("monk", "Monk", 7746, 940, [["ほら、たけの おとが きこえるでしょう。", "Hora, take no oto ga kikoeru deshou.", "There, you can hear the bamboo, can't you?"]], [7736, 7900]);
  w.person("student", "Student", 7600, 970, [["この はし、ながいですね！", "Kono hashi, nagai desu ne!", "This bridge is so long!"]], [7480, 7670]);
}

export const areas: Area[] = [
  {
    name: "Mirror Lake", ja: "かがみ こ", box: [7400, 0, 8000, 620], go: { x: MID, y: 300 },
    letter: { kana: "か", x: 7438, y: 420 },
    paint: paintLake, build: buildLake, rooms: lakeRooms,
  },
  {
    name: "Golden Bamboo", ja: "こがね ちくりん", box: [7400, 620, 8000, 1320], go: { x: MID, y: 1008 },
    letter: { kana: "ね", x: 7964, y: 850 },
    paint: paintBamboo, build: buildBamboo, rooms: bambooRooms,
  },
];