/**
 * The first newer column (x 2000 to 2600). Above: こねこ どおり, a little shopping street full of cats.
 * Below: すずね まち, an old merchant town of white and black storehouses, with a tall bell tower.
 */
import { firstTown } from "./first-town";
import { meadow } from "./meadow";
import { streetLamp, stoneLantern } from "@/lib/street/town-art";
import { art, make, BLUE, COCOA, CORAL, CREAM, DARK_CORAL, DARK_GOLD, DARK_WISTERIA, DARK_WOOD, GOLD, INK, LIGHT_BLUE, LILAC, PINK, RED, STONE, WHITE, WISTERIA, WOOD, type Draw } from "../rooms/api";
import { box, oval } from "../rooms/places-kit";
import type { Area, World } from "./api";
import { catArt, CATS, type Coat } from "./east1-art";
import { rooms } from "./east1-rooms";

const X = 2000;
const pick = (all: typeof rooms, ids: string[]) => Object.fromEntries(ids.map((id) => [id, all[id]]));

/* ── Small things that stand about ── */
function cat(w: World, coat: Coat, x: number, y: number, asleep = false) {
  w.add(catArt(coat, asleep), x, y, [10, 4]);
}
/** A cat up on a roof: the picture has empty space below, so it is drawn over the house whose foot is `base`. */
function roofCat(w: World, coat: Coat, x: number, base: number, up: number, asleep = false) {
  const c = catArt(coat, asleep);
  w.add(make(c.width, c.height + up, (g) => g.drawImage(c, 0, 0)), x, base + 1, undefined, false, true);
}
function lamp(w: World, x: number, y: number) { w.add(art(streetLamp()), x, y, [6, 4]); w.light(x, y - 26, 46); }
function lantern(w: World, x: number, y: number) { w.add(art(stoneLantern()), x, y, [8, 4]); w.light(x, y - 9, 30); }

const paperLamp = () => make(14, 30, (g, r) => { r(6, 14, 2, 16, INK); oval(g, 7, 9, 7, 9, INK); oval(g, 7, 9, 6, 8, CREAM); r(1, 8, 12, 2, CORAL); r(4, 0, 6, 2, INK); r(4, 17, 6, 2, INK); });
const bench = () => make(32, 16, (_, r) => { box(r, 0, 2, 32, 8, RED); r(2, 4, 28, 1, CORAL); r(3, 10, 3, 6, INK); r(26, 10, 3, 6, INK); });
const pots = () => make(30, 18, (g, r) => { [[5, PINK], [15, GOLD], [25, WISTERIA]].forEach(([x, c]) => { box(r, (x as number) - 4, 10, 9, 8, DARK_CORAL); oval(g, x as number, 7, 5, 5, INK); oval(g, x as number, 7, 4, 4, c as string); r((x as number) - 1, 5, 2, 2, WHITE); }); });
const crates = () => make(34, 30, (_, r) => { for (const [x, y] of [[0, 14], [17, 14], [8, 0]]) { box(r, x, y, 17, 16, WOOD); r(x + 2, y + 5, 13, 1, DARK_WOOD); r(x + 2, y + 10, 13, 1, DARK_WOOD); } });
const barrels = () => make(46, 36, (g, r) => { for (const [x, y] of [[0, 14], [23, 14], [12, 0]]) { box(r, x, y + 3, 22, 19, WOOD); oval(g, x + 11, y + 4, 11, 4, INK); oval(g, x + 11, y + 4, 10, 3, DARK_WOOD); r(x + 2, y + 8, 18, 2, DARK_WOOD); r(x + 2, y + 17, 18, 2, DARK_WOOD); box(r, x + 7, y + 10, 8, 7, CREAM); r(x + 9, y + 12, 4, 3, RED); } });
const bales = () => make(44, 30, (g, r) => { for (const [x, y] of [[11, 20], [32, 20], [22, 9]]) { oval(g, x, y, 11, 9, INK); oval(g, x, y, 10, 8, "#E8C468"); for (const d of [-5, 0, 5]) r(x + d, y - 6, 1, 13, DARK_GOLD); r(x - 3, y - 3, 7, 6, CREAM); r(x - 1, y - 1, 3, 3, RED); } });
/** A handcart. */
const cart = () => make(52, 30, (g, r) => { box(r, 4, 8, 42, 12, WOOD); r(5, 13, 40, 1, DARK_WOOD); r(44, 10, 8, 2, DARK_WOOD); box(r, 8, 0, 14, 9, "#E8C468"); box(r, 24, 1, 14, 8, LIGHT_BLUE); for (const x of [13, 36]) { oval(g, x, 22, 8, 8, INK); oval(g, x, 22, 6, 6, DARK_WOOD); r(x - 1, 21, 2, 2, GOLD); r(x, 16, 1, 12, INK); r(x - 6, 22, 13, 1, INK); } });

/** A shopfront with no way in: tiled roof, striped awning, goods in the window. */
function front(wide: number, roof: string, light: string, wall: string, awning: string, goods: "fish" | "flower" | "bread" | "yarn" | "lattice") {
  return make(wide, 74, (g, r) => {
    box(r, 4, 6, wide - 8, 38, roof); r(5, 7, wide - 10, 7, light);
    for (let y = 17; y < 40; y += 6) { r(5, y, wide - 10, 1, "rgba(42,28,24,.3)"); for (let x = 9 + (y % 12 ? 4 : 0); x < wide - 8; x += 8) r(x, y - 4, 1, 4, "rgba(42,28,24,.3)"); }
    r(2, 40, wide - 4, 5, INK); r(3, 41, wide - 6, 2, light);
    box(r, 7, 44, wide - 14, 30, wall);
    for (let x = 8, i = 0; x < wide - 8; x += 6, i++) r(x, 45, Math.min(6, wide - 8 - x), 6 + (i % 2), i % 2 ? WHITE : awning);
    box(r, 12, 55, wide - 24, 15, goods === "lattice" ? "#FFE0A8" : LILAC);
    for (let x = 17, i = 0; x < wide - 20; x += 11, i++) {
      if (goods === "lattice") { r(x, 56, 1, 13, DARK_WOOD); r(x + 5, 56, 1, 13, DARK_WOOD); }
      else if (goods === "fish") { oval(g, x + 3, 64, 5, 3, INK); oval(g, x + 3, 64, 4, 2, i % 2 ? BLUE : CORAL); r(x + 7, 62, 2, 5, INK); }
      else if (goods === "flower") { r(x + 2, 63, 1, 5, DARK_WOOD); oval(g, x + 3, 62, 3.5, 3.5, [PINK, GOLD, WHITE][i % 3]); r(x + 2, 61, 2, 2, RED); }
      else if (goods === "bread") { oval(g, x + 3, 64, 5, 4, INK); oval(g, x + 3, 64, 4, 3, "#E8A858"); r(x + 1, 62, 4, 1, CREAM); }
      else { oval(g, x + 3, 63, 4.5, 4.5, INK); oval(g, x + 3, 63, 3.5, 3.5, [CORAL, WISTERIA, GOLD][i % 3]); r(x + 1, 62, 5, 1, WHITE); }
    }
    r(9, 70, wide - 18, 3, DARK_WOOD);
  });
}

/** The arch at the top of the street, with a cat's ears. Text is drawn on the board. */
const arch = () => make(72, 66, (g, r) => {
  box(r, 3, 16, 6, 50, RED); box(r, 63, 16, 6, 50, RED);
  r(20, 0, 8, 8, INK); r(44, 0, 8, 8, INK); r(22, 2, 4, 6, PINK); r(46, 2, 4, 6, PINK);
  box(r, 0, 7, 72, 19, CREAM); r(1, 8, 70, 2, GOLD); r(1, 23, 70, 2, GOLD);
  g.fillStyle = INK; g.font = "900 10px 'Zen Kaku Gothic New','Noto Sans JP',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("こねこ どおり", 36, 17);
});

/** The great beckoning cat: the street's landmark. */
const maneki = () => make(64, 86, (g, r) => {
  box(r, 4, 70, 56, 16, STONE); box(r, 10, 64, 44, 8, "#D9D0E8"); r(8, 74, 48, 1, WHITE);
  const dot = (x: number, y: number, rx: number, ry: number, c: string) => { oval(g, x, y, rx + 1, ry + 1, INK); oval(g, x, y, rx, ry, c); };
  dot(32, 49, 19, 17, WHITE);
  for (const x of [13, 37]) { r(x, 2, 14, 16, INK); r(x + 2, 4, 10, 14, WHITE); r(x + 5, 6, 4, 8, PINK); }
  dot(32, 25, 21, 17, WHITE);
  dot(13, 22, 6, 11, WHITE); r(10, 15, 7, 1, PINK);
  oval(g, 43, 17, 8, 7, CORAL); oval(g, 19, 14, 6, 4, COCOA);
  r(22, 23, 3, 5, INK); r(39, 23, 3, 5, INK); r(22, 23, 1, 2, WHITE); r(39, 23, 1, 2, WHITE); r(30, 29, 4, 3, DARK_CORAL); r(28, 33, 3, 1, INK); r(33, 33, 3, 1, INK);
  for (const x of [8, 48]) { r(x, 28, 8, 1, STONE); r(x, 32, 8, 1, STONE); }
  r(17, 39, 30, 5, RED); dot(32, 46, 4, 4, GOLD); r(31, 46, 2, 4, INK);
  dot(40, 55, 9, 10, GOLD); r(36, 49, 9, 1, DARK_GOLD); r(36, 61, 9, 1, DARK_GOLD); r(39, 52, 2, 7, DARK_GOLD);
  dot(23, 63, 6, 4, WHITE); dot(44, 64, 6, 4, WHITE);
});

/** A storehouse: thick white walls, a black tiled roof and a black and white crossed wall at the foot. */
function kura(wide: number, tall = 80, sign = false) {
  return make(wide, tall, (g, r) => {
    const eave = 30;
    box(r, 3, 5, wide - 6, eave - 4, "#4B4470");
    for (let x = 8; x < wide - 6; x += 7) { r(x, 8, 2, eave - 10, "#6A5E86"); r(x + 2, 8, 1, eave - 10, "#2F2950"); }
    box(r, 8, 1, wide - 16, 8, "#2F2950"); r(9, 2, wide - 18, 1, STONE);
    box(r, 1, eave, wide - 2, 6, "#2F2950"); for (let x = 3; x < wide - 4; x += 7) r(x, eave + 2, 4, 3, STONE);
    box(r, 6, eave + 5, wide - 12, tall - eave - 5, "#FBF7F2");
    r(7, eave + 6, wide - 14, 3, "rgba(42,28,24,.2)");
    const low = tall - 20;
    r(7, low, wide - 14, 19, "#2F2950");
    g.save(); g.beginPath(); g.rect(7, low, wide - 14, 19); g.clip(); g.strokeStyle = WHITE; g.lineWidth = 1.5;
    for (let x = -20; x < wide + 20; x += 12) { g.beginPath(); g.moveTo(x, low); g.lineTo(x + 19, low + 19); g.moveTo(x + 19, low); g.lineTo(x, low + 19); g.stroke(); }
    g.restore();
    // A small high window with its heavy shutter.
    box(r, wide / 2 - 9, eave + 10, 18, 14, "#2F2950"); r(wide / 2 - 6, eave + 13, 12, 8, "#1E1440"); for (let x = -3; x <= 3; x += 3) r(wide / 2 + x, eave + 13, 1, 8, STONE);
    if (sign) {
      box(r, wide / 2 - 11, tall - 30, 22, 30, "#2F2950"); r(wide / 2 - 8, tall - 27, 16, 26, DARK_WOOD); r(wide / 2, tall - 27, 1, 26, INK); r(wide / 2 - 4, tall - 14, 2, 3, GOLD); r(wide / 2 + 3, tall - 14, 2, 3, GOLD);
      box(r, wide / 2 - 10, tall - 40, 20, 11, CREAM);
      g.fillStyle = INK; g.font = "900 8px 'Zen Kaku Gothic New','Noto Sans JP',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("くら", wide / 2, tall - 34);
    }
  });
}

/** The wooden bell tower. */
const bellTower = () => make(76, 158, (g, r) => {
  // Top roof and finial.
  r(36, 0, 4, 10, INK); r(37, 1, 2, 8, GOLD);
  for (let y = 0; y < 18; y++) { const half = 10 + y * 1.6; r(38 - half - 1, 8 + y, half * 2 + 2, 1, INK); r(38 - half, 8 + y, half * 2, 1, y % 4 ? "#4B4470" : "#6A5E86"); }
  box(r, 1, 25, 74, 6, "#2F2950"); r(0, 22, 6, 5, INK); r(70, 22, 6, 5, INK);
  // The open bell floor.
  r(14, 31, 48, 30, "#3A2430"); for (const x of [13, 58]) box(r, x, 30, 6, 32, DARK_WOOD);
  oval(g, 38, 42, 11, 10, INK); oval(g, 38, 42, 10, 9, "#C9A227"); box(r, 28, 42, 20, 14, "#C9A227"); box(r, 26, 54, 24, 4, "#8F7A4A"); r(30, 46, 16, 1, DARK_GOLD); r(37, 30, 2, 5, INK); r(32, 40, 2, 10, GOLD);
  box(r, 8, 60, 60, 5, WOOD); for (let x = 12; x < 66; x += 7) r(x, 52, 2, 8, DARK_WOOD); r(10, 51, 56, 2, DARK_WOOD);
  // Middle roof.
  for (let y = 0; y < 10; y++) { const half = 30 + y; r(38 - half - 1, 65 + y, half * 2 + 2, 1, INK); r(38 - half, 65 + y, half * 2, 1, y % 4 ? "#4B4470" : "#6A5E86"); }
  // The body, boards and braces, wider at the foot.
  for (let y = 75; y < 157; y++) { const half = 22 + (y - 75) * 0.13; r(38 - half - 1, y, half * 2 + 2, 1, INK); r(38 - half, y, half * 2, 1, y % 9 === 0 ? DARK_WOOD : WOOD); }
  for (let x = 22; x < 58; x += 7) r(x, 76, 1, 80, "rgba(42,28,24,.25)");
  box(r, 29, 84, 18, 14, "#FFE0A8"); r(37, 85, 2, 12, DARK_WOOD); r(30, 90, 16, 2, DARK_WOOD);
  g.strokeStyle = DARK_WOOD; g.lineWidth = 3; g.beginPath(); g.moveTo(17, 104); g.lineTo(59, 122); g.moveTo(59, 104); g.lineTo(17, 122); g.stroke();
  box(r, 12, 101, 52, 4, DARK_WOOD); box(r, 12, 122, 52, 4, DARK_WOOD);
  box(r, 27, 130, 22, 28, DARK_WOOD); r(29, 132, 18, 25, "#5B3A2E"); r(37, 132, 2, 25, INK); r(34, 144, 2, 3, GOLD); r(41, 144, 2, 3, GOLD);
});

/** Fish-shaped cakes for sale from a little stall. */
const stall = () => make(70, 66, (g, r) => {
  box(r, 4, 18, 5, 48, DARK_WOOD); box(r, 61, 18, 5, 48, DARK_WOOD);
  box(r, 0, 2, 70, 18, CORAL); for (let x = 1; x < 68; x += 14) r(x, 3, 7, 16, CREAM);
  box(r, 8, 20, 54, 12, RED);
  g.fillStyle = CREAM; g.font = "900 9px 'Zen Kaku Gothic New','Noto Sans JP',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("たいやき", 35, 27);
  r(10, 32, 50, 16, "#5B3A2E");
  for (const x of [20, 37]) { oval(g, x, 42, 7, 4, INK); oval(g, x, 42, 6, 3, GOLD); r(x + 6, 39, 3, 7, DARK_GOLD); r(x - 3, 41, 1, 1, INK); }
  box(r, 6, 46, 58, 20, WOOD); r(8, 52, 54, 1, DARK_WOOD); r(8, 58, 54, 1, DARK_WOOD);
});

/* ── こねこ どおり ── */
const nekomachi: Area = {
  name: "Kitten Street",
  ja: "こねこ どおり",
  box: [X, 0, X + 600, 620],
  go: { x: X + 300, y: 247 },
  letter: { kana: "も", x: X + 34, y: 112 },
  paint(g, r) {
    meadow(r, X, 0, 600, 160);
    // Warm paving under the whole street, and a darker lane along each row of doors.
    r(X, 160, 600, 452, "#F0E0D0");
    for (let y = 160, i = 0; y < 612; y += 14, i++) for (let x = X + (i % 2) * 14; x < X + 600; x += 28) r(x, y, 14, 14, "#E9D5C4");
    for (const y of [226, 372, 490]) { r(X, y, 600, 24, "#D8C5B8"); for (let x = X + 4; x < X + 600; x += 16) { r(x, y + 3, 12, 8, "#E4D5CA"); r(x + 6, y + 13, 12, 8, "#C9B2A4"); } }
    // The street itself, down the middle.
    r(X + 262, 258, 76, 354, "#D8C5B8");
    for (let y = 262; y < 610; y += 12) { r(X + 266, y, 16, 9, "#E4D5CA"); r(X + 318, y + 6, 16, 9, "#E4D5CA"); }
    // Paw prints wandering down it.
    for (let y = 280, i = 0; y < 600; y += 26, i++) for (const x of [X + 270 + (i % 2) * 6, X + 322 + (i % 2) * 6]) { r(x, y, 5, 4, "#B8879A"); for (const [dx, dy] of [[-2, -3], [1, -4], [4, -3]]) r(x + dx, y + dy, 2, 2, "#B8879A"); }
    // The plaza round the big cat.
    g.fillStyle = "#C9B2A4"; g.beginPath(); g.ellipse(X + 140, 588, 100, 30, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#FFE6EC"; g.beginPath(); g.ellipse(X + 140, 588, 92, 25, 0, 0, Math.PI * 2); g.fill();
    // Stone steps up to the cat shrine at the head of the street.
    for (let y = 130, i = 0; y < 228; y += 8, i++) { r(X + 276, y, 48, 7, i % 2 ? "#C9BEDD" : "#D9D0E8"); r(X + 276, y + 6, 48, 2, "#8D70D6"); }
  },
  build(w) {
    firstTown(w);
    // The top row, facing the long road.
    w.house({ style: "tiled", wall: "#FFE6EC", roof: "#D9553A", shade: "#8F2F20", light: "#FF7F5C", noren: DARK_WISTERIA, wide: 112, sign: "ねこカフェ" }, X + 90, 224,
      { room: "east1_cafe", title: "Cat cafe", romaji: "neko kafe", note: "Drink something and play with the cats." });
    w.add(front(76, "#4F7BD9", "#7FA3F0", CREAM, BLUE, "fish"), X + 195, 224, [70, 28], true);
    w.house({ style: "old", wall: "#F3DCC0", roof: "#75645C", shade: "#43332D", light: "#93817A", noren: DARK_CORAL, wide: 104, sign: "きっさ こはる" }, X + 430, 224,
      { room: "east1_coffee", title: "Old coffee shop", romaji: "kissa Koharu", note: "Coffee, cream soda and toast." });
    w.add(front(78, "#AE98DC", "#C9B6EF", "#FFF0E0", CORAL, "flower"), X + 545, 224, [72, 28], true);
    // The little cat shrine at the head of the steps.
    const shrine = make(48, 46, (_, r) => { box(r, 4, 14, 40, 32, DARK_WOOD); r(8, 20, 32, 22, "#3A2430"); for (let y = 0; y < 14; y++) { r(10 - y * 0.7, 2 + y, 28 + y * 1.4, 1, INK); r(11 - y * 0.7, 2 + y, 26 + y * 1.4, 1, "#4B4470"); } box(r, 16, 36, 16, 10, WOOD); r(19, 38, 10, 1, INK); r(14, 17, 20, 3, RED); });
    w.add(shrine, X + 300, 132, [40, 12], true);
    cat(w, CATS.white, X + 266, 140); cat(w, CATS.calico, X + 336, 140);
    lantern(w, X + 262, 190); lantern(w, X + 338, 190);
    w.sign(X + 350, 224, "ねこの おやしろ", "A little shrine for the street's cats. Be quiet: they are sleeping.");
    // The second row.
    w.house({ style: "hut", wall: "#FFF3DC", roof: "#9B5A3C", shade: "#5A2F20", light: "#B8744F", noren: COCOA, wide: 112, sign: "ふるどうぐ" }, X + 80, 372,
      { room: "east1_reuse", title: "Secondhand shop", romaji: "furudougu", note: "Old things, one of each. You can sell them back." });
    w.add(front(80, "#F5B85A", "#FFD98A", "#FFE6EC", RED, "yarn"), X + 200, 372, [74, 28], true);
    w.add(stall(), X + 376, 370, [62, 16], true);
    w.door(X + 376, 372, "たいやき", { room: "east1_taiyaki", title: "Taiyaki stall", romaji: "taiyaki", note: "Fish-shaped cakes. You can help bake them." });
    w.light(X + 376, 340, 36);
    w.add(front(80, "#4F7BD9", "#7FA3F0", "#F3DCC0", DARK_CORAL, "bread"), X + 464, 372, [74, 28], true);
    w.add(front(72, "#75645C", "#93817A", CREAM, WISTERIA, "lattice"), X + 556, 372, [66, 28], true);
    // The third row.
    ([[52, "#AE98DC", "#C9B6EF", CREAM, GOLD, "flower"], [138, "#D9553A", "#FF7F5C", "#E4ECFA", BLUE, "fish"], [222, "#9B5A3C", "#B8744F", "#FFF0E0", CORAL, "lattice"],
      [382, "#4F7BD9", "#7FA3F0", "#FFE6EC", WISTERIA, "yarn"], [466, "#F5B85A", "#FFD98A", CREAM, RED, "bread"], [550, "#75645C", "#93817A", "#F3DCC0", DARK_CORAL, "flower"]] as const)
      .forEach(([x, roof, light, wall, awning, goods]) => { w.add(front(76, roof, light, wall, awning, goods), X + x, 488, [70, 28], true); w.light(X + x, 472, 26); });
    // The arch over the street.
    w.add(arch(), X + 300, 300, undefined, true);
    w.block(X + 267, 295, X + 273, 300); w.block(X + 327, 295, X + 333, 300);
    // The plaza with the great beckoning cat.
    w.add(maneki(), X + 140, 588, [56, 18], true);
    w.light(X + 140, 556, 60);
    w.sign(X + 188, 596, "おおきな まねきねこ", "A great beckoning cat. One paw up, to invite people in.");
    for (const x of [62, 232]) w.add(bench(), X + x, 590, [32, 8]);
    for (const x of [30, 100, 250]) lamp(w, X + x, 606);
    // Stalls and odds and ends on the other side of the plaza.
    w.add(crates(), X + 372, 572, [34, 12], true); w.add(pots(), X + 420, 580, [30, 8]); w.add(cart(), X + 490, 570, [50, 14], true); w.add(bench(), X + 556, 590, [32, 8]);
    w.tree("blossom", X + 350, 600); w.tree("maple", X + 586, 560); w.tree("wisteria", X + 14, 560);
    for (const y of [346, 462, 596]) { lamp(w, X + 256, y); w.add(paperLamp(), X + 345, y, [6, 4]); w.light(X + 345, y - 20, 30); }
    for (const [x, y] of [[150, 376], [540, 378]]) w.add(pots(), X + x, y, [30, 6]);
    // The cat lane along the top.
    for (let x = 20; x < 600; x += 46) if (x < 240 || x > 370) w.tree(x % 92 === 20 ? "blossom" : x % 3 ? "ginkgo" : "wisteria", X + x, 104 + (x % 4) * 5);
    for (const x of [90, 190, 420, 520]) w.add(pots(), X + x, 142, [30, 6]);
    w.add(bench(), X + 140, 144, [32, 8]); w.add(bench(), X + 470, 144, [32, 8]);
    cat(w, CATS.brown, X + 164, 146, true); cat(w, CATS.grey, X + 400, 130); cat(w, CATS.black, X + 560, 144, true);
    // Cats all over the street.
    cat(w, CATS.calico, X + 62, 582, true); cat(w, CATS.black, X + 204, 578); cat(w, CATS.brown, X + 400, 390); cat(w, CATS.white, X + 140, 500, true);
    cat(w, CATS.grey, X + 345, 270); cat(w, CATS.brown, X + 520, 504); cat(w, CATS.black, X + 254, 384, true);
    roofCat(w, CATS.black, X + 180, 224, 50); roofCat(w, CATS.white, X + 480, 372, 60, true); roofCat(w, CATS.brown, X + 120, 488, 54); roofCat(w, CATS.grey, X + 450, 488, 56, true);
    w.sign(X + 250, 282, "こねこ どおり", "Kitten Street: shops, cafes and many cats. Please be gentle with them.");
    w.person("granny", "Neko granny", X + 160, 398, [["この こ、みけなのよ。", "Kono ko, mike na no yo.", "This one's a calico."], ["ねこは ひなたが すきなのよねえ。", "Neko wa hinata ga suki na no yo nee.", "Cats do love a sunny spot."]]);
    w.person("yui", "Girl", X + 420, 406, [["わあ、ねこ いっぱい！", "Waa, neko ippai!", "Wow, so many cats!"], ["たいやき、おいしいよ。", "Taiyaki, oishii yo.", "The taiyaki's good."]], [X + 360, X + 570]);
    w.person("painter", "Painter", X + 210, 606, [["いま、おおきい ねこ かいてるんです。", "Ima, ookii neko kaiterun desu.", "I'm painting a big cat."]]);
    w.person("tourist", "Visitor", X + 120, 516, [["ふるい おみせが いっぱい ありますね。", "Furui omise ga ippai arimasu ne.", "There are so many old shops."]], [X + 40, X + 250]);
    w.person("ken", "Ken", X + 480, 606, [["どの ねこが すき？", "Dono neko ga suki?", "Which cat do you like?"]], [X + 370, X + 540]);
  },
  rooms: pick(rooms, ["east1_cafe", "east1_reuse", "east1_coffee", "east1_taiyaki"]),
};

/* ── すずね まち ── */
const CANAL = { top: 1196, bottom: 1240 };
const BRIDGES = [150, 440];
const kurumachi: Area = {
  name: "Bell Town",
  ja: "すずね まち",
  box: [X, 620, X + 600, 1320],
  go: { x: X + 300, y: 1008 },
  letter: { kana: "く", x: X + 578, y: 1270 },
  paint(_, r: Draw) {
    meadow(r, X, CANAL.bottom + 8, 600, 1312 - CANAL.bottom);
    r(X, 640, 600, CANAL.top - 640, "#E8D3B8");
    for (let i = 0, n = 5; i < 1700; i++) { n = (n * 16807) % 2147483647; const x = X + (n % 598); n = (n * 16807) % 2147483647; r(x, 642 + (n % (CANAL.top - 646)), 2, 1, i % 2 ? "#D9BE9E" : "#F3E2CC"); }
    const flags = (y: number, h: number) => { r(X, y, 600, h, "#B8ADB0"); for (let x = X, i = 0; x < X + 600; x += 20, i++) { r(x, y + 1, 19, h / 2 - 2, i % 2 ? "#CFC5C8" : "#C4B9BD"); r(x + 8, y + h / 2, Math.min(19, X + 600 - x - 8), h / 2 - 1, i % 2 ? "#C4B9BD" : "#CFC5C8"); } };
    flags(740, 26); flags(872, 26); flags(1118, 26);
    r(X + 270, 640, 60, CANAL.top - 640, "#B8ADB0");
    for (let y = 642; y < CANAL.top - 8; y += 10) { r(X + 272, y, 13, 9, "#CFC5C8"); r(X + 315, y + 3, 13, 9, "#CFC5C8"); }
    // The canal, its stone banks and two arched wooden bridges.
    r(X, CANAL.top - 6, 600, 6, "#857A80"); r(X, CANAL.top, 600, CANAL.bottom - CANAL.top, BLUE); r(X, CANAL.top, 600, 6, "#3D5FB0"); r(X, CANAL.bottom, 600, 6, "#857A80");
    for (let x = X; x < X + 600; x += 16) { r(x, CANAL.top - 6, 1, 6, INK); r(x + 8, CANAL.bottom, 1, 6, INK); }
    for (let i = 0; i < 70; i++) r(X + (i * 89) % 590, CANAL.top + 10 + (i * 13) % 28, 7, 1, LIGHT_BLUE);
    for (const b of BRIDGES) {
      r(X + b - 21, CANAL.top - 10, 42, CANAL.bottom - CANAL.top + 20, INK);
      for (let y = CANAL.top - 9; y < CANAL.bottom + 9; y += 6) { r(X + b - 18, y, 36, 5, WOOD); r(X + b - 18, y, 36, 1, "#D9A875"); }
      r(X + b - 21, CANAL.top - 10, 4, CANAL.bottom - CANAL.top + 20, RED); r(X + b + 17, CANAL.top - 10, 4, CANAL.bottom - CANAL.top + 20, RED);
    }
  },
  build(w) {
    // The canal cannot be walked in, but the bridges can.
    let from = X;
    for (const b of BRIDGES) { w.block(from, CANAL.top, X + b - 15, CANAL.bottom); from = X + b + 15; }
    w.block(from, CANAL.top, X + 600, CANAL.bottom);
    const store = (x: number, base: number, wide: number, tall = 80) => w.add(kura(wide, tall), X + x, base, [wide - 10, 26], true);
    // The back row of storehouses.
    store(48, 738, 84); store(232, 738, 72, 76); store(378, 738, 84, 84); store(470, 738, 78); store(556, 738, 74, 74);
    w.add(kura(88, 86, true), X + 144, 740, [78, 28], true);
    w.door(X + 144, 740, "くら", { room: "east1_kura", title: "Storehouse", romaji: "kura", note: "A paid job: load the cart as the slip says." });
    w.light(X + 144, 724, 30);
    // The teahouse and the bell tower.
    w.house({ style: "old", wall: "#FFF6E6", roof: "#43332D", shade: "#2A1C18", light: "#75645C", noren: DARK_CORAL, wide: 112, sign: "ちゃや もみじ" }, X + 90, 872,
      { room: "east1_chaya", title: "Teahouse", romaji: "chaya Momiji", note: "Guess the teas, and eat dumplings." });
    w.add(bench(), X + 182, 876, [32, 8]);
    store(232, 870, 70, 74);
    w.add(bellTower(), X + 384, 884, [58, 26], true);
    w.door(X + 384, 884, "かねつきの やぐら", { room: "east1_tower", title: "Bell tower", romaji: "kanetsuki no yagura", note: "Climb up, read the clock and ring the bell." });
    w.light(X + 384, 770, 50); w.light(X + 384, 862, 30);
    store(474, 868, 80); store(560, 868, 70, 74);
    lantern(w, X + 342, 886); lantern(w, X + 426, 886);
    // The working yard above the road.
    w.add(bales(), X + 40, 956, [42, 12], true); w.add(cart(), X + 104, 966, [50, 14], true); w.add(barrels(), X + 222, 962, [44, 14], true);
    w.add(crates(), X + 352, 960, [34, 12], true); w.add(barrels(), X + 500, 962, [44, 14], true); w.add(bales(), X + 560, 952, [42, 12]);
    w.tree("maple", X + 160, 958); w.tree("ginkgo", X + 450, 966);
    for (const x of [20, 258, 342, 580]) lamp(w, X + x, 978);
    // Below the road.
    w.house({ style: "shop", wall: "#F3DCC0", roof: "#43332D", shade: "#2A1C18", light: "#75645C", noren: "#4B4470", wide: 110, sign: "しょうゆや" }, X + 80, 1118,
      { room: "east1_shoyu", title: "Soy sauce shop", romaji: "shouyuya", note: "Taste, choose a bottle and have it wrapped." });
    w.add(barrels(), X + 164, 1116, [44, 14], true);
    store(232, 1116, 72, 76); store(372, 1118, 84); store(466, 1116, 80, 74); store(556, 1118, 80, 84);
    w.add(cart(), X + 60, 1180, [50, 14]); w.add(bench(), X + 240, 1180, [32, 8]); w.add(crates(), X + 340, 1180, [34, 12]); w.add(bales(), X + 540, 1180, [42, 12]);
    for (const x of [112, 190, 400, 482]) { w.add(paperLamp(), X + x, 1186, [6, 4]); w.light(X + x, 1166, 30); }
    // The far bank.
    for (const [x, kind] of [[30, "wisteria"], [90, "blossom"], [220, "maple"], [290, "wisteria"], [370, "blossom"], [510, "maple"]] as const) w.tree(kind, X + x, 1284 + (x % 3) * 8);
    for (const x of [60, 254, 330, 478]) lantern(w, X + x, 1272);
    w.add(bench(), X + 190, 1280, [32, 8]);
    w.add(barrels(), X + 556, 1300, [44, 14], true);
    const boat = make(66, 24, (g, r) => { oval(g, 33, 13, 33, 9, INK); oval(g, 33, 12, 31, 7, WOOD); oval(g, 33, 11, 25, 4, DARK_WOOD); box(r, 22, 2, 14, 10, "#E8C468"); box(r, 38, 4, 12, 8, CREAM); });
    w.add(boat, X + 290, 1232, undefined, false, true);
    // Cats who came down from the street above.
    cat(w, CATS.calico, X + 206, 882, true); cat(w, CATS.white, X + 134, 1178); roofCat(w, CATS.black, X + 500, 868, 52, true);
    w.sign(X + 277, 1050, "すずね まち", "Bell Town: an old town of merchants. Their storehouses have thick white walls.");
    w.sign(X + 344, 912, "かねつきの やぐら", "The bell tower. In old towns, a bell told people the time.");
    w.person("carpenter", "Porter", X + 80, 984, [["よいしょ。これ、おもいなあ。", "Yoisho. Kore, omoi naa.", "Oof. This is heavy."], ["くらで しごとが できますよ。", "Kura de shigoto ga dekimasu yo.", "You can get work at the storehouse."]]);
    w.person("samurai", "Guide", X + 440, 910, [["うわあ、たかい とうですねえ。", "Uwaa, takai tou desu nee.", "Wow, what a tall tower."], ["すみません、いま なんじですか。", "Sumimasen, ima nanji desu ka.", "Excuse me, what time is it?"]]);
    w.person("miko", "Passer-by", X + 100, 912, [["おちゃでも どうですか。", "Ocha demo dou desu ka.", "How about some tea or something?"]], [X + 30, X + 250]);
    w.person("driver", "Cart puller", X + 420, 1150, [["この まちは しずかで いいねえ。", "Kono machi wa shizuka de ii nee.", "This town's nice and quiet."]], [X + 340, X + 580]);
    w.person("fisher", "Boatman", X + 410, 1268, [["ふねで おこめを はこんでるんだ。", "Fune de okome o hakonderun da.", "I carry rice by boat."]], [X + 350, X + 500]);
  },
  rooms: pick(rooms, ["east1_tower", "east1_kura", "east1_chaya", "east1_shoyu"]),
};

export const areas: Area[] = [nekomachi, kurumachi];
