/** The hot spring town: wooden inns, a small stream with red bridges, steam everywhere, and the hot water field. */
import { CORAL, COCOA, CREAM, DARK_WOOD, GOLD, INK, LIGHT_BLUE, PINK, STONE, WHITE, WOOD, make, type Draw } from "../rooms/api";
import type { Area, World } from "./api";
import { X0, barrel, block, board, crates, lantern, noren, oval, pic, redBench, start, steam, words } from "./east2-art";

const STREAM = { top: 828, bottom: 860, left: X0 + 12, right: X0 + 588 };
const BRIDGES: [number, number][] = [[X0 + 116, X0 + 148], [X0 + 444, X0 + 476]];
/** The wooden channels of the hot water field. */
const FIELD = { x0: X0 + 58, x1: X0 + 246, y0: 1094, y1: 1196 };
const ROCK = { x: X0 + 470, y: 1128, rx: 78, ry: 36 };

function paint(g: CanvasRenderingContext2D, r: Draw) {
  r(X0, 620, 600, 700, "#E8D8C8");
  let n = 17;
  const rand = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) r(X0 + (rand() * 598 | 0), 620 + (rand() * 698 | 0), 2, 1, rand() > 0.5 ? "#D4C0B0" : "#F6ECE0");
  // Flagstone lanes along the fronts.
  const lane = (x: number, y: number, w: number, h: number) => {
    r(x, y, w, h, "#B8A09A");
    for (let j = 0; j * 10 < h; j++) for (let i = x - (j % 2) * 8; i < x + w; i += 17) { const a = Math.max(x, i), b = Math.min(x + w, i + 16); if (b - a > 2) r(a, y + j * 10, b - a, Math.min(9, h - j * 10), rand() > 0.5 ? "#CDB8AE" : "#C3ABA2"); }
  };
  lane(X0, 778, 600, 40);
  lane(X0, 960, 600, 28);
  lane(X0, 1028, 600, 34);
  lane(X0 + 14, 1206, 572, 30);
  lane(X0 + 272, 1060, 56, 146);
  // The stream: it comes from a spring in the rocks and runs under a grate.
  const { top, bottom, left, right } = STREAM;
  r(left - 3, top - 4, right - left + 6, bottom - top + 8, INK);
  r(left - 2, top - 3, right - left + 4, bottom - top + 6, STONE);
  r(left, top, right - left, bottom - top, "#7FA3F0"); r(left, top, right - left, 5, "#4F7BD9");
  for (let x = left + 4; x < right; x += 11) r(x, top + 8 + (rand() * 20 | 0), 5, 1, "#C6D8F8");
  for (let i = 0; i < 46; i++) { const x = left + rand() * (right - left - 8), y = rand() > 0.5 ? top - 6 : bottom + 1; oval(g, x + 4, y + 3, 5, 3.5, INK); oval(g, x + 4, y + 2.5, 4, 2.5, i % 3 ? STONE : "#A39699"); }
  for (const [a, b] of BRIDGES) {
    r(a - 2, top - 10, b - a + 4, bottom - top + 18, INK); r(a, top - 9, b - a, bottom - top + 16, DARK_WOOD);
    for (let y = top - 9; y < bottom + 5; y += 6) { r(a + 3, y, b - a - 6, 5, WOOD); r(a + 3, y, b - a - 6, 1, "#D9A875"); }
    r(a, top - 9, 3, bottom - top + 16, "#D63A4F"); r(b - 3, top - 9, 3, bottom - top + 16, "#D63A4F");
  }
  // The hot water field: a stone rim, then long wooden channels full of steaming water.
  const f = FIELD;
  r(f.x0 - 9, f.y0 - 9, f.x1 - f.x0 + 18, f.y1 - f.y0 + 18, INK); r(f.x0 - 7, f.y0 - 7, f.x1 - f.x0 + 14, f.y1 - f.y0 + 14, STONE);
  r(f.x0, f.y0, f.x1 - f.x0, f.y1 - f.y0, "#C9A86A");
  for (let i = 0; i < 200; i++) r(f.x0 + (rand() * (f.x1 - f.x0 - 4) | 0), f.y0 + (rand() * (f.y1 - f.y0 - 2) | 0), 3, 2, rand() > 0.5 ? "#F0DFA0" : "#E8C468");
  for (let i = 0; i < 6; i++) {
    const y = f.y0 + 8 + i * 15;
    r(f.x0 + 12, y - 1, f.x1 - f.x0 - 46, 11, INK); r(f.x0 + 13, y, f.x1 - f.x0 - 48, 9, DARK_WOOD); r(f.x0 + 13, y + 2, f.x1 - f.x0 - 48, 5, "#9DD4F2");
    for (let x = f.x0 + 18 + (i % 3) * 5; x < f.x1 - 42; x += 17) r(x, y + 3, 7, 1, WHITE);
  }
  // Where they spill into a blue pool.
  r(f.x1 - 34, f.y0 + 6, 28, f.y1 - f.y0 - 12, INK); r(f.x1 - 32, f.y0 + 8, 24, f.y1 - f.y0 - 16, "#4F7BD9");
  for (let i = 0; i < 6; i++) { r(f.x1 - 34, f.y0 + 10 + i * 15, 10, 5, WHITE); r(f.x1 - 26, f.y0 + 14 + i * 15, 8, 2, LIGHT_BLUE); }
  // An open-air pool among rocks.
  const k = ROCK;
  oval(g, k.x, k.y, k.rx + 6, k.ry + 5, INK); oval(g, k.x, k.y, k.rx + 3, k.ry + 2, STONE); oval(g, k.x, k.y, k.rx - 7, k.ry - 6, "#9DD4F2"); oval(g, k.x, k.y + 4, k.rx - 22, k.ry - 14, "#C6E4F8");
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; oval(g, k.x + Math.cos(a) * (k.rx - 2), k.y + Math.sin(a) * (k.ry - 1), 9, 7, INK); oval(g, k.x + Math.cos(a) * (k.rx - 2), k.y - 1 + Math.sin(a) * (k.ry - 1), 8, 6, i % 3 ? STONE : "#A39699"); }
}

/* ── Wooden buildings ── */
/** A tiled roof seen a little from above, with the ends turned up. */
function roof(r: Draw, x: number, y: number, w: number, h: number, colour = "#75645C", light = "#93817A") {
  r(x + 4, y, w - 8, h, INK); r(x + 5, y + 1, w - 10, h - 2, colour); r(x + 5, y + 1, w - 10, 3, light);
  for (let i = x + 9; i < x + w - 8; i += 7) r(i, y + 4, 2, h - 7, "rgba(42,28,24,.3)");
  r(x, y + h - 4, w, 5, INK); r(x + 1, y + h - 3, w - 2, 2, light);
  r(x, y + h - 7, 4, 4, INK); r(x + w - 4, y + h - 7, 4, 4, INK);
}
/** A storey of lattice windows that glow. */
function lattice(r: Draw, x: number, y: number, w: number, h: number) {
  block(r, x, y, w, h, DARK_WOOD);
  for (let i = x + 4; i + 16 <= x + w - 2; i += 21) { r(i, y + 4, 16, h - 8, INK); r(i + 1, y + 5, 14, h - 10, "#FFE0A8"); for (let k = i + 4; k < i + 15; k += 4) r(k, y + 5, 1, h - 10, DARK_WOOD); r(i + 1, y + Math.round(h / 2), 14, 1, DARK_WOOD); }
}
function ground(r: Draw, x: number, y: number, w: number, h: number, curtain: string) {
  lattice(r, x, y, w, h);
  const d = x + Math.round(w / 2) - 15;
  block(r, d, y + 2, 30, h - 2, "#5B3A2E"); r(d + 3, y + 6, 24, h - 7, "#FFD08A"); r(d + 14, y + 6, 2, h - 7, DARK_WOOD); noren(r, d + 2, y + 4, 26, 13, curtain);
}
const inn = (w: number, name: string, curtain: string, storeys = 2) => {
  const h = 40 + storeys * 28;
  return pic(w, h, (g, r) => {
    for (let s = 0; s < storeys - 1; s++) { roof(r, 0, s * 28, w, 16); lattice(r, 6, 15 + s * 28, w - 12, 22); }
    const y = (storeys - 1) * 28;
    roof(r, 0, y + 6, w, 22);
    ground(r, 5, h - 34, w - 10, 34, curtain);
    board(g, r, Math.round(w / 2) - 26, h - 45, 52, 15, name, CREAM, INK, 9);
    for (const x of [9, w - 18]) lantern(r, x, h - 32, "#FFB938", "#FFF3DC");
  });
};
/** The bathhouse: three roofs, one on another, a chimney and the hot spring mark. */
const bathhouse = () => pic(150, 154, (g, r) => {
  block(r, 118, 2, 14, 60, "#9B5A3C"); r(117, 2, 16, 5, INK);
  roof(r, 48, 6, 54, 24, "#D9553A", "#FF7F5C"); lattice(r, 56, 29, 38, 20);
  roof(r, 20, 42, 110, 24, "#D9553A", "#FF7F5C"); lattice(r, 28, 65, 94, 24);
  roof(r, 0, 82, 150, 26, "#D9553A", "#FF7F5C");
  ground(r, 6, 112, 138, 42, "#4B2A20");
  board(g, r, 49, 96, 52, 19, "ゆのはな", "#4B2A20", CREAM, 11);
  // The mark for a hot spring: a bowl with three lines of steam.
  block(r, 66, 9, 18, 16, CREAM);
  r(68, 19, 14, 1, "#D63A4F"); r(69, 20, 12, 2, "#D63A4F"); r(71, 22, 8, 1, "#D63A4F");
  for (const x of [71, 75, 79]) { r(x, 11, 1, 2, "#D63A4F"); r(x - 1, 13, 1, 3, "#D63A4F"); r(x, 16, 1, 2, "#D63A4F"); }
  for (const x of [12, 30, 111, 129]) lantern(r, x, 115);
});
/** The footbath: a little roof on posts, and a long tub you sit round. */
const footbath = () => pic(118, 78, (g, r) => {
  for (const x of [8, 106]) { r(x, 18, 5, 56, INK); r(x + 1, 18, 3, 55, WOOD); }
  roof(r, 0, 0, 118, 26, "#9B5A3C", "#B8744F");
  board(g, r, 37, 20, 44, 15, "あしゆ", CREAM, INK, 10);
  block(r, 14, 44, 90, 22, WOOD); r(19, 48, 80, 12, "#9DD4F2"); for (let x = 24; x < 92; x += 16) r(x, 52 + (x % 3), 8, 1, WHITE); r(58, 46, 3, 16, DARK_WOOD);
  block(r, 12, 66, 94, 10, "#D9A875"); r(14, 70, 90, 1, DARK_WOOD);
});
const gallery = () => pic(104, 76, (g, r) => {
  block(r, 3, 22, 98, 54, "#5B3A2E");
  for (let x = 0; x < 104; x += 13) { r(x, 0, 13, 22, INK); r(x + 1, 1, 11, 20, (x / 13) % 2 ? CREAM : "#D63A4F"); }
  board(g, r, 27, 5, 50, 15, "しゃてき", GOLD, INK, 10);
  for (const y of [40, 56]) { r(8, y, 88, 3, WOOD); for (let i = 0; i < 6; i++) { const x = 12 + i * 14; block(r, x, y - 11 + (i % 2) * 3, 9, 11 - (i % 2) * 3, [PINK, GOLD, LIGHT_BLUE, CORAL, WHITE, "#A98BEB"][(i + y) % 6]); r(x + 2, y - 9 + (i % 2) * 3, 2, 2, INK); } }
  block(r, 0, 62, 104, 14, WOOD); r(2, 70, 100, 4, DARK_WOOD);
  for (const x of [30, 70]) { r(x, 63, 16, 3, INK); r(x + 12, 60, 3, 4, INK); }
});
const manjuShop = () => pic(80, 76, (g, r) => {
  roof(r, 0, 0, 80, 24); block(r, 4, 23, 72, 53, "#F3DCC0");
  board(g, r, 10, 16, 60, 17, "まんじゅう", CREAM, "#D9553A", 10);
  block(r, 9, 38, 36, 24, "#5B3A2E"); noren(r, 10, 39, 34, 10, "#7657B8");
  block(r, 8, 56, 40, 18, WOOD); for (let i = 0; i < 3; i++) { block(r, 11 + i * 12, 49, 11, 8, "#E8C9A0"); r(13 + i * 12, 51, 7, 1, DARK_WOOD); }
  block(r, 52, 40, 20, 36, DARK_WOOD); r(55, 43, 14, 33, "#FFD08A"); noren(r, 54, 42, 16, 11, "#D9553A");
});
const tower = () => pic(44, 82, (g, r) => {
  for (const x of [8, 32]) { r(x, 16, 5, 66, INK); r(x + 1, 16, 3, 65, DARK_WOOD); }
  r(10, 46, 26, 3, DARK_WOOD); r(10, 64, 26, 3, DARK_WOOD);
  roof(r, 0, 0, 44, 20, "#9B5A3C", "#B8744F"); block(r, 14, 22, 16, 18, "#75645C"); r(12, 38, 20, 4, INK); r(20, 40, 4, 6, GOLD);
});
const sourceRock = () => make(38, 30, (g) => { for (const [x, y, rx, ry] of [[12, 19, 12, 11], [27, 21, 11, 9], [20, 10, 9, 8]]) { oval(g, x, y, rx, ry, INK); oval(g, x, y - 1, rx - 1.5, ry - 1.5, STONE); oval(g, x - 3, y - 4, rx / 3, ry / 4, "#D9D0E8"); } oval(g, 19, 25, 7, 4, "#9DD4F2"); });
const rock = () => make(26, 20, (g) => { oval(g, 13, 11, 13, 9, INK); oval(g, 13, 10, 11.5, 7.5, "#A39699"); oval(g, 9, 7, 5, 3, STONE); });
const fence = (w: number) => make(w, 12, (_, r) => { r(0, 3, w, 2, INK); r(0, 7, w, 2, INK); for (let x = 0; x < w; x += 8) { r(x, 0, 4, 12, INK); r(x + 1, 1, 2, 10, WOOD); } });
const stoneLamp = () => make(12, 26, (_, r) => { block(r, 0, 0, 12, 5, STONE); block(r, 2, 4, 8, 9, "#FFE0A8"); block(r, 1, 12, 10, 4, STONE); block(r, 4, 15, 4, 8, STONE); block(r, 1, 22, 10, 4, STONE); });
const streetLantern = () => pic(12, 34, (_, r) => { r(5, 12, 2, 22, INK); r(1, 2, 10, 2, DARK_WOOD); lantern(r, 1, 2, "#FFB938", "#FFF3DC"); r(3, 32, 6, 2, INK); });
const yukataStand = () => pic(70, 52, (g, r) => {
  r(2, 6, 3, 46, INK); r(65, 6, 3, 46, INK); r(0, 6, 70, 3, INK);
  [["#4F7BD9", WHITE], ["#D63A4F", GOLD], ["#7657B8", PINK]].forEach(([c, d], i) => { const x = 7 + i * 20; block(r, x, 9, 17, 34, c); r(x - 2, 10, 4, 14, c); r(x + 15, 10, 4, 14, c); for (let y = 14; y < 40; y += 8) { r(x + 4, y, 2, 2, d); r(x + 11, y + 4, 2, 2, d); } r(x + 1, 25, 15, 4, d); });
});

function build(w: World) {
  start();
  const flat = (img: HTMLCanvasElement, x: number, base: number) => w.add(img, x, base, undefined, false, true);
  const door = (x: number, y: number, ja: string, room: string, title: string, romaji: string, note: string) => w.door(x, y, ja, { room: `east2-${room}`, title, romaji, note });
  const puff = (x: number, base: number, wide: number, high: number, seed: number) => flat(steam(wide, high, seed), x, base);
  const lamp = (x: number, y: number) => { w.add(streetLantern(), x, y, [6, 4]); w.light(x, y - 24, 40); };

  // The upper street: inns and the bathhouse.
  w.add(inn(72, "たからや", "#4F7BD9"), X0 + 46, 776, [68, 30], true);
  w.add(inn(160, "つきのやど", "#7657B8"), X0 + 178, 776, [154, 32], true);
  door(X0 + 178, 776, "つきのやど", "ryokan", "Tsukinoya inn", "tsuki no yado", "A wooden inn. You can stay the night.");
  w.add(bathhouse(), X0 + 392, 776, [142, 34], true);
  door(X0 + 392, 776, "ゆのはな", "yuya", "Yunohana bathhouse", "yu no hana", "A public bathhouse with three tubs.");
  w.add(manjuShop(), X0 + 530, 776, [76, 26], true);
  door(X0 + 552, 776, "まんじゅう", "manju", "Manju shop", "manjuu", "Buns steamed over the hot spring.");
  puff(X0 + 517, 638 + 56, 40, 56, 1); puff(X0 + 506, 742, 34, 36, 2);
  for (const x of [46, 120, 236, 344, 440, 530]) w.light(X0 + x, 750, 40);
  for (const x of [96, 270, 480, 578]) lamp(X0 + x, 800);
  w.add(barrel(), X0 + 100, 776, [12, 8]); w.add(crates(), X0 + 582, 776, [22, 10]); w.add(redBench(), X0 + 236, 794, [30, 7]);

  // The stream, its spring and its bridges.
  w.block(STREAM.left, STREAM.top, BRIDGES[0][0] + 3, STREAM.bottom);
  w.block(BRIDGES[0][1] - 3, STREAM.top, X0 + 285, STREAM.bottom);
  w.block(X0 + 315, STREAM.top, BRIDGES[1][0] + 3, STREAM.bottom);
  w.block(BRIDGES[1][1] - 3, STREAM.top, STREAM.right, STREAM.bottom);
  const rail = () => make(5, 46, (_, r) => { r(0, 2, 5, 42, INK); r(1, 3, 3, 40, "#D63A4F"); for (const y of [0, 19, 38]) block(r, 0, y, 5, 8, GOLD); });
  for (const x of [X0 + 282, X0 + 318]) flat(rail(), x, STREAM.bottom + 8);
  w.add(sourceRock(), X0 + 30, 852, [34, 20]); puff(X0 + 32, 850, 38, 52, 3);
  for (const x of [72, 208, 262, 356, 520, 564]) puff(X0 + x, STREAM.bottom, 40, 46, x);
  flat(make(20, 40, (_, r) => { r(0, 2, 20, 38, INK); for (let x = 2; x < 19; x += 4) r(x, 4, 2, 34, "#75645C"); }), X0 + 584, STREAM.bottom + 4);
  for (const x of [186, 236, 380]) w.tree("blossom", X0 + x, 826);

  // Between the stream and the road.
  w.add(footbath(), X0 + 205, 946, [106, 30], true); puff(X0 + 205, 912, 80, 44, 4);
  door(X0 + 205, 946, "あしゆ", "ashiyu", "Footbath", "ashiyu", "Rest your feet in hot water.");
  w.add(gallery(), X0 + 392, 944, [102, 28], true); w.light(X0 + 392, 920, 44);
  door(X0 + 392, 944, "しゃてき", "shateki", "Cork gun gallery", "shateki", "Win a prize with a cork gun.");
  w.add(yukataStand(), X0 + 524, 936, [68, 8], true);
  w.sign(X0 + 524, 958, "ゆかた", "Yukata, a light cotton kimono. People at a hot spring often walk about in one.");
  w.add(tower(), X0 + 54, 942, [30, 10], true);
  w.add(redBench(), X0 + 116, 930, [30, 7]); w.add(barrel(), X0 + 322, 930, [12, 8]);
  for (const x of [20, 100, 268, 334, 456, 580]) lamp(X0 + x, 982);
  for (const [x, y] of [[96, 896], [470, 904], [578, 900]]) w.tree("maple", X0 + x, y);
  for (const x of [560, 22]) w.tree("ginkgo", X0 + x, 958);
  w.light(X0 + 205, 920, 50);
  w.sign(X0 + 330, 976, "おんせん まち", "Hot Spring Town. The hot water comes up out of the ground.");

  // Below the road: the hot water field, the open-air pool and more inns.
  const f = FIELD;
  w.block(f.x0 - 7, f.y0 - 5, f.x1 + 7, f.y1 + 7);
  for (let i = 0; i < 4; i++) puff(f.x0 + 28 + i * 44, f.y0 + 50 + (i % 2) * 40, 52, 64, i + 5);
  puff(f.x1 - 20, f.y1, 36, 70, 9);
  flat(fence(f.x1 - f.x0 + 20), (f.x0 + f.x1) / 2, f.y1 + 14);
  flat(fence(f.x1 - f.x0 + 20), (f.x0 + f.x1) / 2, f.y0 - 5);
  w.add(board_("ゆばたけ"), X0 + 258, 1084, [6, 4]);
  w.sign(X0 + 30, 1150, "ゆばたけ", "Yubatake, a hot water field. The water cools as it runs along the wooden channels.");
  w.block(ROCK.x - ROCK.rx - 6, ROCK.y - ROCK.ry + 4, ROCK.x + ROCK.rx + 6, ROCK.y + ROCK.ry - 4);
  w.block(ROCK.x - ROCK.rx + 16, ROCK.y - ROCK.ry - 5, ROCK.x + ROCK.rx - 16, ROCK.y + ROCK.ry + 5);
  for (let i = 0; i < 3; i++) puff(ROCK.x - 44 + i * 44, ROCK.y + 16, 44, 56, i + 11);
  w.add(rock(), ROCK.x + 92, 1112, [22, 10]); w.add(rock(), ROCK.x - 100, 1150, [22, 10]);
  w.add(stoneLamp(), ROCK.x - 96, 1100, [10, 4]); w.add(stoneLamp(), ROCK.x + 96, 1158, [10, 4]); w.light(ROCK.x - 96, 1086, 36); w.light(ROCK.x + 96, 1144, 36);
  w.tree("maple", X0 + 576, 1100); w.tree("blossom", X0 + 368, 1086); w.tree("blossom", X0 + 562, 1186); w.tree("wisteria", X0 + 356, 1192);
  for (const x of [20, 262, 338, 590]) lamp(X0 + x, 1062);
  for (const x of [262, 338]) lamp(X0 + x, 1204);
  w.light((f.x0 + f.x1) / 2, 1140, 90);
  // A last row of inns at the foot of the town.
  [[58, "まつのや", "#D9553A"], [174, "ふくや", "#4B2A20"], [412, "はなや", "#D9553A"], [534, "ゆきのや", "#4F7BD9"]].forEach(([x, name, c]) => { w.add(inn(104, name as string, c as string), X0 + (x as number), 1304, [100, 30], true); w.light(X0 + (x as number), 1284, 40); });
  w.add(tower(), X0 + 294, 1296, [30, 10], true);
  for (const x of [116, 236, 350, 473]) { w.add(barrel(), X0 + x, 1256, [12, 8]); }
  for (const x of [58, 174, 412, 534]) w.add(redBench(), X0 + x + 26, 1320 - 6, [30, 6]);

  w.person("okami", "Innkeeper", X0 + 140, 796, [["いらっしゃいませ。おとまりですか。", "Irasshaimase. Otomari desu ka.", "Welcome. Are you staying the night?"], ["ゆうはんは ろくじです。", "Yuuhan wa rokuji desu.", "Dinner is at six."]]);
  w.person("matsuda", "Old man", X0 + 262, 942, [["あしが あたたかいと、げんきに なります。", "Ashi ga atatakai to, genki ni narimasu.", "When my feet are warm, I feel well."]]);
  w.person("mei", "Mei", X0 + 440, 966, [["しゃてきで ねこの にんぎょうが ほしいです。", "Shateki de neko no ningyou ga hoshii desu.", "At the gallery, I want the cat doll."]]);
  w.person("fujita", "Manju seller", X0 + 516, 798, [["できたての まんじゅうは いかがですか。", "Dekitate no manjuu wa ikaga desu ka.", "Would you like a freshly made bun?"]]);
  w.person("monk", "Bather", X0 + 340, 1140, [["いい ゆでした。", "Ii yu deshita.", "That was a good bath."], ["おふろの あとで みずを のみます。", "Ofuro no ato de mizu o nomimasu.", "After a bath I drink water."]]);
  w.person("nami", "Visitor", X0 + 180, 806, [["ゆかたで さんぽします。", "Yukata de sanpo shimasu.", "I am taking a walk in my yukata."]], [X0 + 40, X0 + 560]);
  w.person("linh", "Linh", X0 + 110, 1222, [["ゆげが たくさん でて いますね。", "Yuge ga takusan dete imasu ne.", "There is a lot of steam coming up."]], [X0 + 30, X0 + 560]);
}

/** A tall wooden post with a name on it. */
const board_ = (name: string) => pic(17, 20 + name.length * 11, (g, r) => {
  block(r, 1, 0, 15, 6 + name.length * 11, WOOD); [...name].forEach((c, i) => words(g, c, 8.5, 9 + i * 11, 9, INK)); r(6, 6 + name.length * 11, 5, 14, COCOA);
});

export const spa = {
  name: "Hot Spring Town",
  ja: "おんせん まち",
  box: [X0, 620, X0 + 600, 1320] as Area["box"],
  go: { x: X0 + 300, y: 1008 },
  letter: { kana: "ゆ", x: ROCK.x - 112, y: 1143 },
  paint,
  build,
};
