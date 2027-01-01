/** Outdoor pictures of the castle, the park and Harapeko Street. All names are made up. */
import { BLUE, COCOA, CORAL, CREAM, DARK_CORAL, DARK_GOLD, DARK_WISTERIA, DARK_WOOD, DEEP_PINK, FONT, GOLD, INK, LIGHT_BLUE, LILAC, PINK, RED, STONE, WHITE, WISTERIA, WOOD, make, type Draw } from "../rooms/api";
import { box, oval } from "../rooms/places-kit";

const words = (g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, colour = INK) => {
  g.fillStyle = colour; g.font = `900 ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, x, y);
};
/** A stone wall that leans in towards the top. */
function stoneBase(r: Draw, cx: number, top: number, high: number, wide: number) {
  for (let y = 0; y < high; y++) {
    const half = wide / 2 + y * 0.45;
    r(cx - half, top + y, half * 2, 1, y % 7 === 6 ? "#6E6070" : "#A39699");
    for (let x = -half + ((Math.floor(y / 7) % 2) * 6); x < half - 2; x += 13) r(cx + x, top + y, 1, 1, "#6E6070");
    r(cx - half, top + y, 1, 1, INK); r(cx + half - 1, top + y, 1, 1, INK);
  }
  r(cx - wide / 2 - high * 0.45, top + high - 1, wide + high * 0.9, 1, INK);
}
/** One roof of a castle, its ends turned up, edged in gold. */
function eave(r: Draw, cx: number, y: number, wide: number, high: number) {
  for (let i = 0; i < high; i++) {
    const half = wide / 2 - (high - i) * 1.6;
    r(cx - half, y + i, half * 2, 1, i % 3 === 2 ? "#3F3862" : "#5C5488");
    r(cx - half, y + i, 1, 1, INK); r(cx + half - 1, y + i, 1, 1, INK);
  }
  r(cx - wide / 2 - 3, y + high, wide + 6, 3, INK); r(cx - wide / 2 - 2, y + high, wide + 4, 1, GOLD);
  for (const s of [-1, 1]) { r(cx + s * (wide / 2 + 3) - 2, y + high - 3, 4, 4, INK); r(cx + s * (wide / 2 + 3) - 1, y + high - 2, 2, 2, GOLD); }
}
const wallWith = (r: Draw, cx: number, y: number, wide: number, high: number) => {
  box(r, cx - wide / 2, y, wide, high, WHITE);
  r(cx - wide / 2 + 1, y + high - 4, wide - 2, 3, "#D9D0E8");
  for (let x = cx - wide / 2 + 8; x < cx + wide / 2 - 8; x += 14) box(r, x, y + 4, 6, high - 10, "#3A2C3C");
};
/** A golden fish that guards the roof, its tail in the air. */
function goldFish(r: Draw, x: number, y: number, way: 1 | -1) {
  box(r, x - 4, y + 6, 8, 7, GOLD); box(r, x - 3 + way * 1, y + 1, 5, 7, GOLD); box(r, x - 3 + way * 3, y - 1, 6, 4, DARK_GOLD); r(x - way * 2, y + 8, 1, 2, INK);
}
export const castleKeep = () => make(168, 140, (g, r) => {
  stoneBase(r, 84, 108, 32, 128);
  wallWith(r, 84, 84, 116, 26); eave(r, 84, 72, 136, 12);
  wallWith(r, 84, 58, 88, 16); eave(r, 84, 46, 104, 12);
  wallWith(r, 84, 34, 60, 14); eave(r, 84, 18, 80, 16);
  r(56, 15, 56, 4, INK); r(58, 16, 52, 2, "#5C5488"); goldFish(r, 61, 3, 1); goldFish(r, 107, 3, -1);
  // The gold star that gives the castle its name, on a gable.
  for (let i = 0; i < 12; i++) r(84 - i * 1.5 - 1, 60 + i, i * 3 + 2, 1, i === 11 ? INK : WHITE);
  oval(g, 84, 68, 5, 5, INK); oval(g, 84, 68, 4, 4, GOLD); r(83, 63, 2, 10, GOLD); r(79, 67, 10, 2, GOLD); r(83, 67, 2, 2, WHITE);
  box(r, 70, 112, 28, 28, DARK_WOOD); r(83, 113, 2, 26, COCOA); for (let y = 116; y < 136; y += 6) for (const x of [73, 79, 87, 93]) r(x, y, 2, 2, GOLD);
});
export const turret = () => make(60, 70, (_, r) => {
  stoneBase(r, 30, 50, 20, 38); wallWith(r, 30, 32, 36, 20); eave(r, 30, 22, 48, 10); wallWith(r, 30, 13, 22, 10); eave(r, 30, 4, 34, 9);
});
export const wallTop = (w: number) => make(w, 16, (_, r) => {
  box(r, 0, 5, w, 11, WHITE); r(0, 2, w, 5, INK); r(1, 3, w - 2, 3, "#5C5488");
  for (let x = 7; x < w - 6; x += 16) r(x, 9, 4, 4, "#3A2C3C");
});
export const banner = (colour: string, mark = GOLD) => make(14, 40, (g, r) => {
  r(1, 0, 2, 40, DARK_WOOD); box(r, 3, 2, 11, 28, colour); oval(g, 8.5, 11, 3, 3, mark); r(4, 24, 9, 2, mark);
});
export const redSeat = () => make(38, 16, (_, r) => { box(r, 0, 3, 38, 7, RED); r(1, 4, 36, 2, "#F06A7B"); for (const x of [3, 32]) r(x, 9, 3, 7, INK); box(r, 7, 0, 7, 4, CREAM); });
export const redUmbrella = () => make(44, 42, (g, r) => {
  r(21, 8, 2, 34, DARK_WOOD); oval(g, 22, 10, 21, 9, INK); oval(g, 22, 9, 19, 7.5, RED); for (let x = 7; x < 40; x += 7) r(x, 5, 1, 7, "#F06A7B"); r(3, 12, 38, 2, DARK_CORAL); r(21, 0, 2, 3, INK);
});
export const boatHut = () => make(76, 64, (_, r) => {
  box(r, 6, 26, 64, 38, "#C08A5A"); for (let x = 12; x < 68; x += 8) r(x, 27, 1, 36, DARK_WOOD);
  for (let i = 0; i < 24; i++) { const half = 14 + i; r(38 - half, 4 + i, half * 2, 1, i % 5 === 4 ? COCOA : "#4F7BD9"); r(38 - half, 4 + i, 1, 1, INK); r(37 + half, 4 + i, 1, 1, INK); }
  r(0, 28, 76, 3, INK); box(r, 27, 38, 22, 26, "#3A2C3C"); r(29, 40, 18, 6, DARK_CORAL); box(r, 9, 40, 13, 12, "#FFE0A8"); box(r, 54, 40, 13, 12, "#FFE0A8");
});
export const boat = (roof: boolean) => make(48, 30, (g, r) => {
  oval(g, 24, 21, 23, 8, INK); oval(g, 24, 20, 21.5, 6.5, WOOD); oval(g, 24, 20, 17, 4, DARK_WOOD);
  if (roof) { r(11, 7, 2, 14, INK); r(35, 7, 2, 14, INK); box(r, 7, 2, 34, 7, RED); r(9, 4, 30, 1, GOLD); }
  r(4, 29, 34, 1, WHITE);
});

/* ── The food street ── */
/** The shared shop front: a plank wall, a striped awning, a name board, a bright window and a door. */
function front(g: CanvasRenderingContext2D, r: Draw, x: number, y: number, wide: number, wall: string, a: string, b: string, name: string, door = true) {
  box(r, x + 3, y, wide - 6, 56, wall);
  for (let i = x + 12; i < x + wide - 8; i += 11) r(i, y + 1, 1, 54, "rgba(42,28,24,.2)");
  box(r, x + 6, y + 3, wide - 12, 15, CREAM); words(g, name, x + wide / 2, y + 11, Math.min(11, (wide - 18) / name.length));
  for (let i = 0; i < wide; i += 10) { const w = Math.min(10, wide - i); r(x + i, y + 20, w, 9, (i / 10) % 2 ? b : a); r(x + i + 1, y + 29, w - 2, 2, (i / 10) % 2 ? b : a); }
  r(x, y + 19, wide, 1, INK);
  const mid = x + wide / 2;
  if (door) {
    box(r, mid - 13, y + 32, 26, 24, "#3A2C3C"); r(mid - 12, y + 33, 24, 9, a); r(mid - 1, y + 33, 2, 9, INK);
    for (const left of [x + 10, mid + 18]) { const w = mid - 28 - x; box(r, left, y + 34, w, 15, "#FFE0A8"); for (let i = left + 5; i < left + w - 4; i += 9) { oval(g, i + 1, y + 45, 3, 2.5, DARK_CORAL); r(i, y + 37, 1, 4, DARK_WOOD); } r(left, y + 49, w, 3, WOOD); }
  } else {
    box(r, x + 14, y + 34, wide - 28, 14, "#3A2C3C"); box(r, x + 10, y + 46, wide - 20, 10, WOOD);
    for (let i = x + 18; i < x + wide - 20; i += 11) { oval(g, i + 3, y + 43, 4, 3, "#F5B85A"); r(i + 1, y + 41, 5, 1, COCOA); }
  }
}
export const takoyakiShop = () => make(136, 122, (g, r) => {
  front(g, r, 4, 66, 128, "#D9553A", RED, WHITE, "たこやき たこぽん");
  // A giant octopus holds on to the roof.
  for (const [s, k] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) {
    for (let i = 0; i < 9; i++) { const x = 68 + s * (16 + k * 6 + i * (4.6 - k * 2)), y = 42 + k * 7 + Math.sin(i * 0.8) * 5 + i * (k ? 1.2 : 0.4); oval(g, x, y, 7 - i * 0.45, 7 - i * 0.45, INK); oval(g, x, y - 1, 6 - i * 0.45, 6 - i * 0.45, CORAL); r(x, y + 2, 2, 2, PINK); }
  }
  oval(g, 68, 34, 31, 33, INK); oval(g, 68, 34, 29, 31, CORAL); oval(g, 57, 16, 8, 6, "#FFA98E");
  r(40, 16, 56, 6, INK); r(41, 17, 54, 4, WHITE); for (let x = 46; x < 94; x += 10) r(x, 17, 3, 4, BLUE);
  for (const x of [57, 79]) { oval(g, x, 35, 7, 8, INK); oval(g, x, 35, 6, 7, WHITE); oval(g, x + 1, 37, 3, 4, INK); r(x, 34, 2, 2, WHITE); }
  oval(g, 68, 52, 9, 7, INK); oval(g, 68, 52, 7, 5, DARK_CORAL); oval(g, 68, 52, 3, 2.5, INK);
});
export const okonomiShop = () => make(124, 108, (g, r) => {
  front(g, r, 2, 52, 120, "#7A4B3A", DARK_CORAL, CREAM, "おこのみやき じゅうじゅうや");
  // A giant round one on a giant iron plate, with two spatulas.
  box(r, 20, 40, 84, 12, "#4B4470");
  oval(g, 62, 30, 40, 19, INK); oval(g, 62, 30, 38, 17, "#C97F1E"); oval(g, 62, 27, 33, 13, "#7A3A22");
  for (let i = 0; i < 6; i++) for (let j = 0; j < 20; j += 3) r(36 + i * 10 + Math.abs((j % 12) - 6), 18 + j + (i % 2), 3, 2, CREAM);
  for (let i = 0; i < 26; i++) r(36 + ((i * 17) % 52), 18 + ((i * 7) % 18), 3, 2, i % 2 ? "#F5C9A0" : PINK);
  for (const s of [-1, 1]) { for (let i = 0; i < 16; i++) r(62 + s * (38 + i) - 2, 26 - i, 5, 3, DARK_WOOD); box(r, 62 + s * 34 - 7, 28, 14, 10, STONE); }
  for (const x of [44, 62, 80]) for (let y = 0; y < 10; y++) r(x + (y % 4 < 2 ? 0 : 2), y, 2, 1, WHITE);
});
export const kushiShop = () => make(116, 112, (g, r) => {
  front(g, r, 2, 56, 112, "#4B4470", BLUE, WHITE, "くしかつ くしのすけ");
  // Three giant skewers stand on the roof.
  const stick = (x: number, what: number) => {
    r(x - 2, 6, 4, 52, INK); r(x - 1, 7, 2, 50, "#E8C9A0");
    const [rx, ry] = what === 1 ? [13, 10] : [10, 17];
    oval(g, x, 26, rx + 1, ry + 1, INK); oval(g, x, 26, rx, ry, "#C97F1E"); oval(g, x - 2, 22, rx - 5, ry - 6, "#FFB938");
    for (let i = 0; i < 16; i++) r(x - rx + 3 + ((i * 7) % (rx * 2 - 6)), 26 - ry + 4 + ((i * 11) % (ry * 2 - 8)), 2, 2, i % 2 ? "#FFD98A" : "#A9702C");
  };
  stick(28, 0); stick(58, 1); stick(90, 0);
  box(r, 36, 42, 44, 13, GOLD); words(g, "にどづけ きんし", 58, 49, 6);
});
export const theatre = () => make(152, 132, (g, r) => {
  box(r, 6, 34, 140, 98, "#7657B8"); for (let x = 16; x < 140; x += 14) r(x, 35, 1, 96, DARK_WISTERIA);
  // A great laughing star.
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * Math.PI * 2) / 5; for (let d = 8; d < 30; d += 2) { const w = (30 - d) * 0.55 + 1; oval(g, 76 + Math.cos(a) * d, 30 + Math.sin(a) * d, w, w, GOLD); } }
  oval(g, 76, 30, 17, 17, GOLD); for (const x of [69, 83]) { r(x - 3, 25, 6, 2, INK); r(x - 4, 27, 2, 2, INK); r(x + 2, 27, 2, 2, INK); }
  oval(g, 76, 36, 9, 6, INK); r(66, 29, 20, 6, GOLD); r(73, 39, 6, 2, RED);
  box(r, 14, 56, 124, 20, CREAM); words(g, "わらいぼし げきじょう", 76, 66, 11);
  for (let x = 12; x < 142; x += 8) { oval(g, x, 53, 2, 2, x % 16 === 4 ? CORAL : WHITE); oval(g, x, 80, 2, 2, x % 16 === 4 ? WHITE : CORAL); }
  box(r, 58, 90, 36, 42, "#3A2C3C"); r(59, 91, 34, 10, RED); r(75, 91, 2, 40, INK); r(63, 112, 3, 3, GOLD); r(86, 112, 3, 3, GOLD);
  for (const [x, c] of [[16, CORAL], [108, LIGHT_BLUE]] as const) { box(r, x, 90, 28, 32, c); for (const dx of [8, 20]) { oval(g, x + dx, 103, 5, 5, CREAM); r(x + dx - 3, 101, 2, 1, INK); r(x + dx + 1, 101, 2, 1, INK); r(x + dx - 2, 105, 4, 2, INK); box(r, x + dx - 5, 109, 10, 12, DARK_WOOD); } }
});
export const nobori = (colour: string, text: string) => make(16, 48, (g, r) => {
  r(1, 0, 2, 48, DARK_WOOD); r(1, 1, 14, 2, DARK_WOOD); box(r, 3, 3, 12, 34, colour); for (let i = 0; i < text.length; i++) words(g, text[i], 9, 9 + i * 8, 7, WHITE);
});
/** A lantern on a post, taller than a person. */
export const chochin = (colour = RED) => make(16, 34, (g, r) => {
  r(7, 0, 2, 34, DARK_WOOD); oval(g, 8, 11, 8, 10, INK); oval(g, 8, 11, 7, 9, colour); for (const y of [6, 11, 16]) r(2, y, 12, 1, "rgba(42,28,24,.35)"); r(4, 1, 8, 2, INK); r(4, 20, 8, 2, INK); r(5, 7, 2, 5, "rgba(255,255,255,.5)");
});
/** A row of little lanterns strung between two poles. */
export const lanternString = (w: number) => make(w, 30, (g, r) => {
  r(0, 0, 3, 30, DARK_WOOD); r(w - 3, 0, 3, 30, DARK_WOOD);
  for (let x = 2; x < w - 2; x++) r(x, 2 + Math.sin((x / w) * Math.PI) * 6, 1, 1, INK);
  for (let x = 12; x < w - 10; x += 16) { const y = 3 + Math.sin((x / w) * Math.PI) * 6; oval(g, x, y + 5, 4, 5, INK); oval(g, x, y + 5, 3, 4, (x / 16) % 2 < 1 ? CORAL : GOLD); }
});
export const streetArch = () => make(84, 62, (g, r) => {
  for (const x of [2, 72]) { box(r, x, 14, 10, 48, RED); r(x + 2, 15, 2, 46, "#F06A7B"); }
  box(r, 0, 2, 84, 22, GOLD); box(r, 4, 5, 76, 16, CREAM); words(g, "はらぺこ どおり", 42, 13, 9);
  for (let x = 8; x < 80; x += 8) r(x, 0, 3, 3, CORAL);
});
export const pufferShop = () => make(100, 108, (g, r) => {
  front(g, r, 2, 52, 96, "#3D5FB0", BLUE, WHITE, "ふぐ ぷくや", false);
  for (let i = 0; i < 14; i++) { const a = (i * Math.PI) / 7; oval(g, 50 + Math.cos(a) * 30, 28 + Math.sin(a) * 23, 3, 3, INK); }
  oval(g, 50, 28, 30, 23, INK); oval(g, 50, 28, 28, 21, "#C6D8F8"); oval(g, 50, 39, 22, 9, WHITE);
  for (const x of [38, 62]) { oval(g, x, 23, 5, 5, INK); oval(g, x, 23, 4, 4, WHITE); r(x - 1, 22, 3, 3, INK); }
  oval(g, 50, 33, 5, 4, INK); oval(g, 50, 33, 3, 2, DEEP_PINK); for (const s of [-1, 1]) { oval(g, 50 + s * 33, 32, 6, 9, INK); oval(g, 50 + s * 33, 32, 5, 8, GOLD); }
});
export const crabShop = () => make(120, 108, (g, r) => {
  front(g, r, 6, 52, 108, "#A04F3C", CORAL, CREAM, "かに かにまる", false);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) for (let i = 0; i < 16; i++) { const x = 60 + s * (24 + i * 1.8), y = 32 + k * 7 - Math.sin((i / 15) * Math.PI) * 9 + i * 0.6; r(x - 2, y - 2, 5, 5, INK); r(x - 1, y - 1, 3, 3, RED); }
    oval(g, 60 + s * 42, 14, 14, 11, INK); oval(g, 60 + s * 42, 14, 12, 9, RED); for (let i = 0; i < 9; i++) r(60 + s * 42 - i / 2, 4 + i, i + 1, 1, "#8D70D6");
    r(60 + s * 9 - 1, 12, 3, 14, INK); oval(g, 60 + s * 9, 11, 5, 5, INK); oval(g, 60 + s * 9, 11, 4, 4, WHITE); r(60 + s * 9 - 1, 10, 3, 3, INK);
  }
  oval(g, 60, 36, 30, 18, INK); oval(g, 60, 36, 28, 16, RED); oval(g, 50, 29, 8, 4, "#F06A7B"); r(52, 42, 16, 3, INK);
});
export const gyozaShop = () => make(100, 100, (g, r) => {
  front(g, r, 2, 44, 96, "#C08A5A", GOLD, CREAM, "ぎょうざ ぱりぱりてい", false);
  oval(g, 50, 24, 36, 21, INK); oval(g, 50, 24, 34, 19, "#FFF3DC"); g.clearRect(0, 26, 100, 19); r(10, 25, 80, 8, INK); r(12, 25, 76, 5, "#C97F1E"); box(r, 18, 32, 64, 8, STONE);
  for (let i = 0; i < 7; i++) for (let y = 0; y < 8; y++) r(26 + i * 8 - y / 3, 7 + y + Math.abs(i - 3), 2, 1, "#E8C9A0");
});
export function sprite(o: { hair: string; skin?: string; top: string; legs: string; band?: string; apron?: string; bun?: boolean; spikes?: boolean; mask?: boolean; beard?: boolean; bow?: string; vest?: string; small?: boolean }) {
  return make(14, 25, (_, r) => {
    const skin = o.skin ?? "#FFD9C2", d = o.small ? 4 : 0;
    box(r, 4, 20, 3, 5, o.legs); box(r, 7, 20, 3, 5, o.legs);
    box(r, 2, 12 + d / 2, 10, 10 - d / 2, o.top); box(r, 0, 13 + d / 2, 3, 7 - d / 2, o.top); box(r, 11, 13 + d / 2, 3, 7 - d / 2, o.top); r(1, 19, 1, 2, skin); r(12, 19, 1, 2, skin);
    if (o.vest) { r(3, 13 + d / 2, 2, 8 - d / 2, o.vest); r(9, 13 + d / 2, 2, 8 - d / 2, o.vest); }
    if (o.apron) { r(4, 15, 6, 6, o.apron); r(5, 13, 1, 2, o.apron); r(8, 13, 1, 2, o.apron); }
    box(r, 2, 2 + d, 10, 11, o.hair); r(3, 6 + d, 8, 6, skin);
    r(4, 8 + d, 1, 2, INK); r(9, 8 + d, 1, 2, INK); r(6, 11 + d, 2, 1, DARK_CORAL); r(3, 10 + d, 1, 1, PINK); r(10, 10 + d, 1, 1, PINK);
    if (o.band) { r(2, 4 + d, 10, 2, o.band); r(11, 5 + d, 2, 3, o.band); }
    if (o.bun) box(r, 4, 0 + d, 6, 4, o.hair);
    if (o.spikes) for (const x of [3, 6, 9]) { r(x, 0 + d, 2, 3, INK); r(x, 1 + d, 1, 2, o.hair); }
    if (o.mask) { r(3, 10 + d, 8, 3, o.hair); r(2, 4 + d, 10, 2, RED); }
    if (o.beard) { r(4, 11 + d, 6, 3, o.hair); r(6, 14, 2, 2, o.hair); r(4, 7 + d, 2, 1, o.hair); r(8, 7 + d, 2, 1, o.hair); }
    if (o.bow) { r(4, 13 + d / 2, 2, 3, o.bow); r(8, 13 + d / 2, 2, 3, o.bow); r(6, 14 + d / 2, 2, 1, INK); }
  });
}
