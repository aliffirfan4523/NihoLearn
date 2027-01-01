/** Snow Country, east column: the five new characters and the outdoor pictures. */
import { COCOA, CREAM, DARK_WOOD, FONT, GOLD, INK, LIGHT_BLUE, PINK, RED, STONE, WHITE, WISTERIA, WOOD, make, type Draw } from "../rooms/api";
import { block, oval, words } from "./east2-art";

export const SNOW = "#F4F7FF", SHADE = "#D5E0F8", DEEP = "#B4C6EE";

/* ── Characters, 14 x 25 ── */
interface Body { hair: string; coat: string; trim: string; legs: string; face?: string; extra: (r: Draw) => void }
const figure = ({ hair, coat, trim, legs, face = "#F6CBA4", extra }: Body) => make(14, 25, (_, r) => {
  block(r, 2, 1, 10, 11, face); r(3, 2, 8, 3, hair); r(3, 4, 1, 4, hair); r(10, 4, 1, 4, hair);
  r(5, 7, 1, 2, INK); r(8, 7, 1, 2, INK); r(4, 9, 1, 1, PINK); r(9, 9, 1, 1, PINK);
  block(r, 2, 11, 10, 10, coat); r(6, 12, 2, 8, trim);
  block(r, 0, 12, 3, 8, coat); block(r, 11, 12, 3, 8, coat);
  block(r, 3, 20, 4, 5, legs); block(r, 7, 20, 4, 5, legs);
  extra(r);
});
/** A rancher grandfather: straw-brown hat, white beard, red checked jacket, rubber boots. */
export const genArt = () => figure({ hair: "#D8D4DC", coat: "#B0402F", trim: CREAM, legs: "#4A5A86", face: "#E8B48C", extra: (r) => {
  block(r, 3, 0, 8, 4, WOOD); r(1, 3, 12, 2, INK); r(2, 3, 10, 1, WOOD);
  r(4, 10, 6, 2, WHITE); r(5, 12, 4, 1, WHITE); r(3, 13, 1, 6, "#8F2F20"); r(10, 13, 1, 6, "#8F2F20"); r(3, 16, 8, 1, "#8F2F20");
  r(4, 23, 2, 2, COCOA); r(8, 23, 2, 2, COCOA);
} });
/** A small girl: pink ski suit, knitted cap with a bobble, goggles pushed up. */
export const koharuArt = () => make(14, 25, (g) => g.drawImage(figure({ hair: DARK_WOOD, coat: "#F291A8", trim: WHITE, legs: "#7657B8", extra: (r) => {
  block(r, 2, 0, 10, 4, GOLD); r(6, 0, 2, 1, WHITE); r(3, 3, 8, 2, INK); r(4, 3, 2, 1, LIGHT_BLUE); r(8, 3, 2, 1, LIGHT_BLUE); r(2, 11, 10, 2, WHITE);
} }), 0, 3, 14, 22));
/** A ski instructor: long black ponytail, blue and white jacket. */
export const rinArt = () => figure({ hair: "#2A2030", coat: "#4F7BD9", trim: WHITE, legs: "#2F3560", extra: (r) => {
  r(3, 0, 8, 3, "#2A2030"); r(11, 3, 2, 8, "#2A2030"); r(3, 1, 8, 1, RED); r(3, 13, 8, 2, WHITE); r(4, 11, 6, 2, RED);
} });
/** A ramen cook: white towel round the head, black work shirt, red apron. */
export const tetsuArt = () => figure({ hair: "#2A1C18", coat: "#2F2A38", trim: "#2F2A38", legs: "#4B2A20", face: "#E8AE84", extra: (r) => {
  block(r, 2, 0, 10, 4, WHITE); r(11, 2, 2, 3, WHITE); r(5, 1, 4, 1, LIGHT_BLUE);
  r(4, 14, 6, 7, "#D63A4F"); r(5, 15, 4, 1, CREAM); r(4, 6, 2, 1, INK); r(8, 6, 2, 1, INK);
} });
/** The woman of the flower hill: grey bob, lavender apron, a scarf. */
export const sumireArt = () => figure({ hair: "#8A7A98", coat: "#FFF3DC", trim: "#A98BEB", legs: "#7A4B3A", extra: (r) => {
  r(2, 1, 10, 3, "#8A7A98"); r(2, 3, 2, 7, "#8A7A98"); r(10, 3, 2, 7, "#8A7A98");
  r(3, 11, 8, 2, "#7657B8"); r(3, 15, 8, 6, "#A98BEB"); r(5, 17, 1, 1, WHITE); r(8, 18, 1, 1, WHITE);
} });

/* ── Pictures with words: painted again once the letters have loaded ── */
const painted: (() => void)[] = [];
let text = "";
function sharp(w: number, h: number, said: string, paint: (g: CanvasRenderingContext2D, r: Draw) => void) {
  const c = make(w, h, () => {});
  const g = c.getContext("2d")!;
  const again = () => { g.clearRect(0, 0, w, h); paint(g, (x, y, rw, rh, colour) => { g.fillStyle = colour; g.fillRect(x, y, rw, rh); }); };
  text += said;
  painted.push(again);
  again();
  return c;
}
export const loadWords = () => document.fonts.load(`900 10px ${FONT}`, text).then(() => painted.forEach((p) => p()));

function signboard(g: CanvasRenderingContext2D, r: Draw, cx: number, y: number, label: string, back = CREAM, ink = INK) {
  const w = label.length * 10 + 10;
  block(r, Math.round(cx - w / 2), y, w, 15, back);
  words(g, label, cx, y + 7.5, 9, ink);
}
/** A sloping roof heaped with snow, icicles under the eaves. */
function snowRoof(r: Draw, x: number, y: number, w: number, h: number, colour = "#7A4B3A") {
  for (let i = 0; i < h; i++) {
    const inset = Math.round(((h - 1 - i) * Math.min(w / 3, h * 1.1)) / h);
    const left = x + inset, wide = w - inset * 2;
    r(left, y + i, wide, 1, INK);
    r(left + 2, y + i, wide - 4, 1, i > h - 7 ? colour : SNOW);
    // The roof shows down both slopes, and the snow is in shade on the right.
    r(left + 2, y + i, 3, 1, colour); r(left + wide - 5, y + i, 3, 1, colour);
    if (i <= h - 7) r(left + Math.round(wide * 0.66), y + i, Math.max(0, wide - 5 - Math.round(wide * 0.66)), 1, SHADE);
    if (i > h - 11 && i <= h - 7) r(left + 5, y + i, wide - 10, 1, SHADE);
  }
  r(x, y + h, w, 2, INK);
  for (let i = x + 4; i < x + w - 3; i += 9) { r(i, y + h - 6, 5, 2, SNOW); r(i + 2, y + h + 2, 2, 2 + (i % 3) * 2, LIGHT_BLUE); }
}
function windowAt(r: Draw, x: number, y: number, w = 18, h = 16) {
  block(r, x, y, w, h, "#FFE0A8"); r(x + Math.floor(w / 2), y, 1, h, DARK_WOOD); r(x, y + Math.floor(h / 2), w, 1, DARK_WOOD); r(x - 1, y + h - 1, w + 2, 3, SNOW);
}
function logs(r: Draw, x: number, y: number, w: number, h: number) {
  r(x, y, w, h, INK);
  for (let j = y + 1; j + 5 < y + h; j += 6) { r(x + 1, j, w - 2, 5, WOOD); r(x + 1, j + 4, w - 2, 1, DARK_WOOD); }
  for (let j = y; j + 6 <= y + h; j += 6) for (const i of [x - 3, x + w - 3]) { block(r, i, j, 6, 6, "#D9A875"); r(i + 2, j + 2, 2, 2, DARK_WOOD); }
}
const doorway = (r: Draw, x: number, y: number, h: number, curtain?: string) => {
  block(r, x, y, 24, h, DARK_WOOD); r(x + 3, y + 3, 18, h - 4, "#FFD08A"); r(x + 11, y + 3, 2, h - 4, DARK_WOOD);
  if (curtain) for (let i = 0; i < 3; i++) r(x + 2 + i * 7, y + 2, 6, 11, curtain);
};

/** A log building: cabin, lodge, shop. The door is in the middle of its foot. */
export const cabin = (w: number, wall: number, roof: number, sign: string, o: { curtain?: string; roofColour?: string; chimney?: boolean } = {}) =>
  sharp(w + 8, wall + roof + 4, sign, (g, r) => {
    const top = roof + 4, mid = Math.round(w / 2) + 4;
    if (o.chimney) { block(r, w - 18, 2, 12, roof, "#9B5A3C"); r(w - 20, 0, 16, 4, SNOW); }
    logs(r, 7, top - 4, w - 6, wall + 4);
    snowRoof(r, 0, 4, w + 8, roof, o.roofColour);
    doorway(r, mid - 12, top + wall - 30, 30, o.curtain);
    for (let x = 16; x + 18 < mid - 16; x += 26) { windowAt(r, x, top + wall - 26); windowAt(r, w + 8 - x - 18, top + wall - 26); }
    if (sign) signboard(g, r, mid, top - 9, sign);
  });

/** The red barn of the dairy farm, with its silo. */
export const barn = () => sharp(176, 120, "まきば", (g, r) => {
  block(r, 140, 24, 32, 96, STONE); for (let y = 36; y < 116; y += 12) r(141, y, 30, 1, "#857A80"); r(143, 25, 6, 93, "#D9D0E8");
  oval(g, 156, 24, 17, 14, INK); oval(g, 156, 24, 15.5, 12.5, SNOW); r(141, 24, 30, 4, "#B0402F");
  block(r, 6, 52, 128, 68, "#B0402F"); for (let x = 14; x < 130; x += 8) r(x, 54, 1, 64, "#8F2F20");
  snowRoof(r, 0, 4, 140, 50, "#5A2F20");
  block(r, 58, 28, 24, 20, CREAM); r(69, 29, 2, 18, DARK_WOOD); r(59, 37, 22, 2, DARK_WOOD);
  block(r, 48, 76, 44, 44, CREAM); block(r, 52, 80, 36, 40, DARK_WOOD);
  for (let i = 0; i < 36; i++) { r(52 + i, 80 + Math.round(i * 1.1), 2, 2, CREAM); r(86 - i, 80 + Math.round(i * 1.1), 2, 2, CREAM); }
  signboard(g, r, 70, 58, "まきば");
  windowAt(r, 16, 82); windowAt(r, 106, 82);
});
/** The ice cream shop, with a soft cream as tall as its roof. */
export const iceShop = () => sharp(120, 112, "アイス", (g, r) => {
  block(r, 8, 58, 104, 54, "#FFF0E0"); for (let x = 8; x < 108; x += 13) { r(x, 58, 13, 12, INK); r(x + 1, 58, 11, 11, (x / 13) % 2 < 1 ? "#F291A8" : WHITE); }
  r(4, 54, 112, 5, INK); r(5, 55, 110, 3, SNOW);
  // The cone and the cream.
  for (let i = 0; i < 22; i++) { const w = 26 - i; r(60 - w / 2 - 1, 33 + i, w + 2, 1, INK); r(60 - w / 2, 33 + i, w, 1, i % 5 === 0 ? "#C97F1E" : "#E8B04A"); }
  for (const [y, rx] of [[30, 19], [21, 15], [13, 10], [7, 5]]) { oval(g, 60, y, rx + 1, 7, INK); oval(g, 60, y, rx, 6, WHITE); oval(g, 60 + rx / 3, y + 2, rx / 2, 2.5, SHADE); }
  signboard(g, r, 60, 71, "アイス", CREAM, "#D9553A");
  doorway(r, 48, 86, 26); windowAt(r, 18, 86, 20, 16); windowAt(r, 82, 86, 20, 16);
});
/** The cheese workshop: stone below, a wheel of cheese for its sign. */
export const cheeseHouse = () => sharp(124, 106, "チーズ", (g, r) => {
  block(r, 8, 46, 108, 60, "#FFF3DC"); r(9, 84, 106, 21, STONE); for (let x = 14; x < 112; x += 16) { r(x, 86, 1, 8, "#857A80"); r(x + 8, 95, 1, 9, "#857A80"); } r(9, 94, 106, 1, "#857A80");
  snowRoof(r, 0, 4, 124, 44, "#4F7BD9");
  oval(g, 62, 30, 15, 15, INK); oval(g, 62, 30, 13.5, 13.5, GOLD); r(62, 17, 1, 13, INK); r(62, 30, 12, 1, INK); oval(g, 56, 27, 2.5, 2.5, "#C97F1E"); oval(g, 59, 37, 2, 2, "#C97F1E"); oval(g, 68, 36, 1.5, 1.5, "#C97F1E");
  signboard(g, r, 62, 56, "チーズ");
  doorway(r, 50, 76, 30); windowAt(r, 18, 70, 22); windowAt(r, 84, 70, 22);
});

/* ── Animals, plants and street things ── */
export const cow = (flip = false, calf = false) => make(calf ? 26 : 34, calf ? 19 : 25, (g, r) => {
  const k = calf ? 0.76 : 1;
  g.scale(flip ? -k : k, k);
  if (flip) g.translate(-34, 0);
  for (const x of [8, 13, 22, 27]) { block(r, x, 17, 4, 8, WHITE); r(x + 1, 22, 2, 2, COCOA); }
  block(r, 6, 7, 27, 13, WHITE); r(12, 8, 8, 6, "#43332D"); r(23, 12, 7, 6, "#43332D"); r(16, 19, 7, 3, PINK); r(32, 9, 2, 9, INK);
  block(r, 0, 2, 13, 13, WHITE); r(1, 3, 4, 4, "#43332D"); r(0, 0, 3, 3, "#C9A86A"); r(10, 0, 3, 3, "#C9A86A"); block(r, 1, 10, 11, 6, PINK); r(3, 12, 2, 2, INK); r(8, 12, 2, 2, INK); r(3, 7, 2, 2, INK); r(8, 7, 2, 2, INK);
});
export const pine = (s = 1) => make(Math.round(28 * s), Math.round(40 * s), (g) => {
  g.scale(s, s);
  const r: Draw = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  block(r, 11, 32, 6, 8, DARK_WOOD);
  for (const [top, h, half] of [[14, 20, 13], [6, 17, 11], [0, 14, 8]]) for (let i = 0; i < h; i++) {
    const w = Math.round((half * (i + 1)) / h);
    r(14 - w - 1, top + i, w * 2 + 2, 1, INK); r(14 - w, top + i, w * 2, 1, i < h * 0.5 ? SNOW : i > h - 3 ? "#4B3A7E" : "#6A55A8");
  }
});
export const snowman = () => make(18, 26, (g, r) => {
  oval(g, 9, 18, 8.5, 8, INK); oval(g, 9, 18, 7.5, 7, SNOW); oval(g, 9, 8, 6.5, 6.5, INK); oval(g, 9, 8, 5.5, 5.5, SNOW);
  block(r, 5, 0, 8, 4, RED); r(6, 7, 1, 2, INK); r(11, 7, 1, 2, INK); r(8, 9, 4, 2, "#F08030"); r(3, 12, 12, 2, "#4F7BD9"); r(12, 14, 2, 4, "#4F7BD9");
});
export const lamp = () => make(12, 34, (_, r) => { r(5, 10, 2, 22, INK); block(r, 1, 2, 10, 10, "#FFE0A8"); r(0, 0, 12, 3, SNOW); r(3, 32, 6, 2, INK); });
export const fence = (w: number) => make(w, 14, (_, r) => { for (const y of [4, 9]) { r(0, y, w, 3, INK); r(0, y + 1, w, 1, WOOD); } for (let x = 0; x <= w - 5; x += 16) { block(r, x, 1, 5, 13, WOOD); r(x, 0, 5, 3, SNOW); } });
export const bale = () => make(18, 14, (g, r) => { block(r, 0, 2, 18, 12, "#E8C468"); for (let x = 3; x < 16; x += 4) r(x, 4, 1, 8, "#C97F1E"); r(0, 0, 18, 4, SNOW); });
export const milkCans = () => make(24, 18, (_, r) => { for (const x of [0, 12]) { block(r, x + 1, 5, 10, 13, "#D9D0E8"); r(x + 3, 6, 2, 11, WHITE); block(r, x + 3, 1, 6, 5, STONE); r(x + 2, 0, 8, 2, INK); } });
export const bench = () => make(28, 14, (_, r) => { block(r, 0, 3, 28, 6, "#9B5A3C"); r(1, 1, 26, 3, SNOW); r(3, 9, 3, 5, INK); r(22, 9, 3, 5, INK); });
export const skis = () => make(26, 30, (_, r) => { r(0, 24, 26, 3, INK); [RED, "#4F7BD9", GOLD, WISTERIA].forEach((c, i) => { block(r, 1 + i * 6, 3, 4, 27, c); r(2 + i * 6, 0, 2, 4, c); }); });
export const skier = (coat: string) => make(18, 22, (_, r) => { block(r, 5, 1, 7, 7, "#F6CBA4"); r(5, 0, 7, 3, coat); block(r, 4, 7, 9, 9, coat); r(5, 16, 2, 4, INK); r(10, 16, 2, 4, INK); r(0, 20, 17, 2, RED); r(1, 8, 1, 12, INK); r(15, 8, 1, 12, INK); });
/** A tower of the ski lift, and a chair that hangs from the cable. */
export const liftTower = () => make(20, 52, (_, r) => { block(r, 8, 4, 5, 48, STONE); block(r, 0, 2, 20, 5, "#857A80"); r(0, 0, 20, 2, SNOW); });
export const chair = (coat: string) => make(18, 24, (_, r) => { r(8, 0, 2, 10, INK); block(r, 1, 9, 16, 3, "#857A80"); block(r, 5, 9, 8, 8, "#F6CBA4"); block(r, 4, 15, 10, 6, coat); block(r, 1, 19, 16, 3, "#D63A4F"); r(5, 22, 2, 2, INK); r(11, 22, 2, 2, INK); });
/** A red lantern string across the ramen alley, with its posts. */
export const lanternString = (w: number) => sharp(w, 62, "みそ", (g, r) => {
  for (const x of [0, w - 4]) { block(r, x, 4, 4, 58, DARK_WOOD); r(x, 2, 4, 3, SNOW); }
  for (let x = 3; x < w - 3; x++) r(x, 6 + Math.round(Math.sin((x / w) * Math.PI) * 6), 1, 1, INK);
  for (let i = 1; i < 8; i++) {
    const x = Math.round((i * w) / 8) - 5, y = 7 + Math.round(Math.sin((i / 8) * Math.PI) * 6);
    block(r, x, y, 11, 14, "#D63A4F"); r(x + 2, y, 7, 2, INK); r(x + 2, y + 12, 7, 2, INK);
    words(g, i % 2 ? "み" : "そ", x + 5.5, y + 7, 8, CREAM);
  }
});
/** The milk can on a plinth that says the farm's name. */
export const bigSign = (label: string) => sharp(label.length * 10 + 16, 30, label, (g, r) => {
  for (const x of [5, label.length * 10 + 7]) block(r, x, 14, 4, 16, DARK_WOOD);
  signboard(g, r, label.length * 5 + 8, 3, label); r(4, 1, label.length * 10 + 8, 3, SNOW);
});
