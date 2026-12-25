/** The pictures of Snow Country's first column: snow huts, ice sculptures, brick warehouses and its new people. */
import { COCOA, CORAL, CREAM, DARK_CORAL, DARK_GOLD, DARK_WISTERIA, DARK_WOOD, FONT, GOLD, INK, LIGHT_BLUE, LILAC, PINK, RED, STONE, WHITE, WISTERIA, WOOD, make, type Draw } from "../rooms/api";
import { box, oval } from "../rooms/places-kit";

export const SNOW = "#F6FAFF", SHADE = "#D3E2F7", ICE = "#BFE0FA", DEEP_ICE = "#7FB4EC", BRICK = "#A8483C", DARK_BRICK = "#7E3230", WARM = "#FFD98A";

const words = (g: CanvasRenderingContext2D, text: string, x: number, y: number, size = 9, colour = INK) => {
  g.fillStyle = colour; g.font = `900 ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, x, y);
};
/** An outlined blob of snow or ice. */
const blob = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, c: string) => { oval(g, x, y, rx + 1, ry + 1, INK); oval(g, x, y, rx, ry, c); };
/** A thick layer of snow lying along a ledge, with little drips. */
const drift = (r: Draw, x: number, y: number, w: number, deep = 6) => {
  r(x + 1, y - 1, w - 2, 1, INK); r(x, y, w, deep, SNOW); r(x, y + deep - 2, w, 2, SHADE);
  for (let i = x + 3, n = 0; i < x + w - 5; i += 9, n++) r(i, y + deep, 4, 2 + (n % 3), SNOW);
};

/** A wooden house under a heavy roof of snow. The door is in the middle of the foot. */
export const snowHouse = (wide: number, wall: string, roof: string, noren: string, sign: string) => make(wide, 82, (g, r) => {
  for (let y = 0; y < 30; y++) {
    const inset = Math.max(2, 16 - y);
    r(inset - 1, 6 + y, wide - inset * 2 + 2, 1, INK);
    r(inset, 6 + y, wide - inset * 2, 1, y < 20 ? (y % 6 ? SNOW : "#E8F0FC") : roof);
  }
  drift(r, 2, 24, wide - 4, 8);
  box(r, 6, 36, wide - 12, 46, wall);
  for (let x = 12; x < wide - 10; x += 8) r(x, 38, 1, 42, "rgba(42,28,24,.18)");
  box(r, 16, 38, wide - 32, 13, CREAM); words(g, sign, wide / 2, 45);
  box(r, wide / 2 - 13, 54, 26, 28, WARM); r(wide / 2 - 1, 55, 2, 27, DARK_WOOD);
  for (const x of [-13, -4, 5]) box(r, wide / 2 + x, 53, 9, 13, noren);
  for (const x of [11, wide - 31]) if (wide > 72) { box(r, x, 56, 20, 16, WARM); r(x + 9, 57, 2, 14, DARK_WOOD); r(x + 1, 63, 18, 2, DARK_WOOD); drift(r, x - 1, 72, 22, 3); }
  r(1, 79, wide - 2, 3, SNOW);
});

/** A food tent with a striped front. */
export const tent = (wide: number, colour: string, sign: string) => make(wide, 70, (g, r) => {
  for (const x of [4, wide - 9]) box(r, x, 20, 5, 50, DARK_WOOD);
  for (let y = 0; y < 14; y++) { const inset = 12 - y; r(inset - 1 > 0 ? inset - 1 : 0, 2 + y, wide - Math.max(0, inset - 1) * 2, 1, INK); r(Math.max(1, inset), 2 + y, wide - Math.max(1, inset) * 2, 1, SNOW); }
  box(r, 1, 15, wide - 2, 14, colour); for (let x = 3; x < wide - 8; x += 14) r(x, 16, 6, 12, CREAM);
  box(r, wide / 2 - 24, 17, 48, 11, CREAM); words(g, sign, wide / 2, 23, 8);
  r(9, 29, wide - 18, 20, "#5B3A2E");
  for (let x = 14; x < wide - 16; x += 13) { box(r, x, 40, 10, 8, STONE); r(x + 2, 36, 1, 3, WHITE); r(x + 6, 34, 1, 4, WHITE); }
  box(r, 6, 48, wide - 12, 22, WOOD); r(8, 56, wide - 16, 1, DARK_WOOD); r(8, 63, wide - 16, 1, DARK_WOOD);
  for (const x of [12, wide - 20]) { box(r, x, 50, 8, 11, RED); r(x + 1, 55, 6, 1, CREAM); }
});

/** The great ice castle: the festival's landmark. */
export const iceCastle = () => make(184, 128, (g, r) => {
  const tower = (x: number, y: number, w: number) => {
    box(r, x, y + 14, w, 128 - y - 14, ICE);
    r(x + 2, y + 16, 3, 128 - y - 20, WHITE); r(x + w - 6, y + 16, 5, 128 - y - 18, DEEP_ICE);
    for (let i = 0; i < 14; i++) { const half = (w / 2 + 3) * (i / 14); r(x + w / 2 - half - 1, y + i, half * 2 + 2, 1, INK); r(x + w / 2 - half, y + i, half * 2, 1, i % 4 ? DEEP_ICE : LILAC); }
  };
  tower(6, 40, 30); tower(148, 40, 30); tower(40, 20, 28); tower(116, 20, 28);
  box(r, 34, 66, 116, 62, "#D4ECFD");
  for (let x = 36; x < 148; x += 14) box(r, x, 60, 9, 9, ICE);
  for (let y = 76; y < 126; y += 10) { r(35, y, 114, 1, "#A9D2F6"); for (let x = 42 + (y % 20 ? 9 : 0); x < 146; x += 18) r(x, y - 9, 1, 9, "#A9D2F6"); }
  tower(72, 0, 40);
  // Gate and windows, lit from inside.
  blob(g, 92, 100, 16, 18, "#4F7BD9"); box(r, 76, 100, 32, 28, "#4F7BD9"); r(79, 102, 26, 26, "#3D5FB0");
  for (const [x, y] of [[88, 30], [88, 52], [50, 44], [126, 44], [16, 66], [158, 66], [50, 80], [126, 80]]) { box(r, x, y, 9, 13, WARM); r(x + 2, y + 2, 2, 4, WHITE); }
  g.strokeStyle = WHITE; g.lineWidth = 2;
  for (const [x, y] of [[10, 62], [44, 40], [78, 22], [120, 40], [152, 62], [60, 74]]) { g.beginPath(); g.moveTo(x, y + 14); g.lineTo(x + 9, y + 2); g.stroke(); }
  for (const x of [0, 160]) { blob(g, x + 12, 122, 11, 6, SNOW); }
});

/** A giant cat of snow with a red scarf. */
export const snowCat = () => make(84, 100, (g, r) => {
  blob(g, 42, 92, 40, 7, SHADE);
  blob(g, 42, 66, 30, 27, SNOW); oval(g, 56, 70, 13, 20, SHADE); oval(g, 40, 68, 18, 20, SNOW);
  for (const x of [14, 52]) { r(x, 2, 18, 20, INK); r(x + 2, 4, 14, 18, SNOW); r(x + 6, 7, 6, 10, PINK); }
  blob(g, 42, 30, 29, 23, SNOW);
  oval(g, 31, 28, 3, 4, INK); oval(g, 53, 28, 3, 4, INK); r(30, 26, 2, 2, WHITE); r(52, 26, 2, 2, WHITE);
  r(39, 34, 6, 4, DARK_CORAL); r(36, 39, 5, 1, INK); r(43, 39, 5, 1, INK);
  for (const x of [8, 62]) { r(x, 33, 14, 1, STONE); r(x, 38, 14, 1, STONE); }
  box(r, 15, 48, 54, 9, RED); box(r, 52, 52, 11, 24, RED); r(54, 72, 2, 6, CREAM); r(59, 72, 2, 6, CREAM);
  blob(g, 26, 90, 10, 6, SNOW); blob(g, 58, 90, 10, 6, SNOW);
});

/** An ice sculpture on a block: 0 a swan, 1 a fish, 2 a bear. */
export const iceWork = (kind: number) => make(34, 44, (g, r) => {
  box(r, 3, 30, 28, 14, SNOW); r(5, 38, 24, 4, SHADE);
  if (kind === 0) { blob(g, 19, 24, 11, 6, ICE); r(8, 8, 5, 17, INK); r(9, 9, 3, 16, ICE); blob(g, 11, 8, 5, 4, ICE); r(2, 8, 5, 3, GOLD); blob(g, 23, 19, 7, 5, "#D4ECFD"); }
  else if (kind === 1) { blob(g, 17, 18, 12, 9, ICE); r(27, 10, 6, 17, INK); r(27, 12, 4, 13, ICE); r(9, 15, 3, 3, INK); r(14, 12, 2, 12, DEEP_ICE); r(20, 12, 2, 12, DEEP_ICE); }
  else { blob(g, 17, 22, 11, 9, ICE); blob(g, 8, 7, 4, 4, ICE); blob(g, 26, 7, 4, 4, ICE); blob(g, 17, 12, 10, 9, ICE); r(12, 10, 2, 3, INK); r(21, 10, 2, 3, INK); blob(g, 17, 16, 4, 3, WHITE); r(16, 15, 3, 2, INK); }
  r(11, 20, 2, 5, WHITE);
});

export const snowman = (hat = RED) => make(22, 34, (g, r) => {
  blob(g, 11, 25, 10, 8, SNOW); blob(g, 11, 12, 7, 6, SNOW);
  r(7, 10, 2, 2, INK); r(13, 10, 2, 2, INK); r(10, 13, 5, 2, "#F08030");
  r(5, 17, 13, 3, hat); r(15, 19, 3, 6, hat); box(r, 6, 1, 10, 6, hat); r(9, 24, 2, 2, COCOA); r(9, 28, 2, 2, COCOA);
});
/** A snow lantern with a candle in it. */
export const iceLamp = () => make(16, 20, (g, r) => { blob(g, 8, 12, 7, 7, SNOW); box(r, 4, 9, 8, 9, WARM); r(7, 12, 2, 4, CORAL); r(2, 18, 12, 2, SHADE); });
/** A string of little flags and bulbs between two poles. */
export const garland = (wide: number) => make(wide, 48, (g, r) => {
  for (const x of [0, wide - 4]) box(r, x, 2, 4, 46, DARK_WOOD);
  for (let x = 4; x < wide - 4; x += 4) r(x, 6 + Math.round(Math.sin((x / (wide - 4)) * Math.PI) * 9), 4, 1, INK);
  for (let x = 12, i = 0; x < wide - 10; x += 13, i++) { const y = 7 + Math.round(Math.sin((x / (wide - 4)) * Math.PI) * 9); blob(g, x, y + 4, 3, 3, [CORAL, GOLD, LIGHT_BLUE, PINK][i % 4]); r(x - 1, y + 2, 1, 2, WHITE); }
});
/** A dark pine with snow on each layer. */
export const snowPine = (tall = 48) => make(32, tall, (g, r) => {
  r(14, tall - 10, 5, 10, INK); r(15, tall - 10, 3, 9, DARK_WOOD);
  const layers = 3, step = (tall - 14) / layers;
  for (let k = 0; k < layers; k++) {
    for (let i = 0; i < step + 6; i++) {
      const y = Math.round(k * step + i), half = Math.round(3 + (i / (step + 6)) * (8 + k * 3));
      r(16 - half - 1, y, half * 2 + 2, 1, INK); r(16 - half, y, half * 2, 1, i < step * 0.55 ? SNOW : i < step * 0.8 ? SHADE : "#4C5C8C");
    }
  }
});
/** A tree with no leaves and snow along its arms. */
export const bareTree = () => make(34, 44, (g) => {
  const limb = (x0: number, y0: number, x1: number, y1: number, w: number) => {
    g.lineCap = "round";
    for (const [c, width, up] of [[INK, w + 2, 0], ["#6E4E46", w, 0], [WHITE, Math.max(1, w - 1.5), -1.5]] as const) {
      if (c === WHITE && x0 === x1) continue;
      g.strokeStyle = c; g.lineWidth = width; g.beginPath(); g.moveTo(x0, y0 + up); g.lineTo(x1, y1 + up); g.stroke();
    }
  };
  limb(17, 43, 17, 20, 5); limb(17, 30, 5, 17, 3); limb(17, 26, 29, 13, 3); limb(17, 20, 13, 5, 2); limb(9, 21, 5, 8, 1); limb(25, 17, 29, 4, 1); limb(17, 20, 22, 7, 1);
});

/** A brick warehouse with a snowy roof and iron shutters. `door` cuts a lit doorway; `sign` hangs over it. */
export const warehouse = (wide: number, tall: number, sign = "", door = false) => make(wide, tall, (g, r) => {
  for (let y = 0; y < 24; y++) { const inset = Math.max(1, Math.round((24 - y) * wide / 100)); r(inset - 1, y + 1, wide - inset * 2 + 2, 1, INK); r(inset, y + 1, wide - inset * 2, 1, y % 7 === 6 ? SHADE : SNOW); }
  box(r, 3, 24, wide - 6, tall - 24, BRICK);
  for (let y = 30, n = 0; y < tall - 2; y += 6, n++) { r(4, y, wide - 8, 1, DARK_BRICK); for (let x = 8 + (n % 2) * 6; x < wide - 6; x += 12) r(x, y - 5, 1, 5, DARK_BRICK); }
  drift(r, 1, 22, wide - 2, 5);
  const windows = Math.max(1, Math.floor((wide - 20) / 26));
  for (let i = 0; i < windows; i++) {
    const x = wide / 2 + (i - (windows - 1) / 2) * 26 - 7;
    box(r, x, 33, 14, 15, "#3A2E50"); oval(g, x + 7, 34, 7, 4, INK); r(x + 2, 36, 10, 10, WARM); r(x + 6, 36, 1, 10, DARK_WOOD); r(x + 2, 40, 10, 1, DARK_WOOD); drift(r, x - 1, 48, 16, 2);
  }
  if (sign) { box(r, wide / 2 - 33, tall - 38, 66, 13, CREAM); words(g, sign, wide / 2, tall - 31, 9); }
  if (door) { box(r, wide / 2 - 14, tall - 24, 28, 24, WARM); r(wide / 2 - 1, tall - 23, 2, 22, DARK_WOOD); r(wide / 2 - 12, tall - 21, 24, 2, DARK_WOOD); r(wide / 2 - 4, tall - 12, 2, 3, COCOA); r(wide / 2 + 3, tall - 12, 2, 3, COCOA); }
  else { box(r, wide / 2 - 14, tall - 22, 28, 22, "#4B4470"); r(wide / 2 - 1, tall - 21, 2, 20, INK); for (const y of [-17, -7]) r(wide / 2 - 12, tall + y, 24, 2, "#6A5E86"); }
  if (door && wide > 100) for (const x of [12, wide - 34]) { box(r, x, tall - 24, 22, 18, WARM); r(x + 10, tall - 23, 2, 16, DARK_WOOD); }
});

export const gasLamp = () => make(16, 46, (g, r) => {
  r(6, 14, 4, 30, INK); r(7, 15, 2, 28, "#4B4470"); box(r, 3, 42, 10, 4, "#4B4470"); r(2, 18, 12, 2, INK);
  box(r, 3, 4, 10, 12, WARM); r(5, 7, 2, 5, WHITE); r(7, 5, 2, 10, "rgba(42,28,24,.35)"); box(r, 1, 2, 14, 4, "#2F2950"); r(6, 0, 4, 2, INK); r(3, 1, 10, 1, SNOW);
});
/** The steam clock of the port: a little tower that puffs on the hour. */
export const steamClock = () => make(46, 100, (g, r) => {
  for (const [x, y, s] of [[14, 8, 6], [27, 5, 5], [34, 11, 4]]) blob(g, x, y, s, s - 1, WHITE);
  box(r, 9, 14, 28, 6, "#B9843E"); box(r, 12, 19, 22, 24, "#D9A84E"); blob(g, 23, 31, 9, 9, CREAM);
  r(22, 24, 2, 8, INK); r(23, 30, 6, 2, INK); for (const [x, y] of [[22, 23], [22, 38], [15, 30], [30, 30]]) r(x, y, 2, 2, COCOA);
  box(r, 9, 42, 28, 6, "#B9843E"); box(r, 15, 47, 16, 40, "#8A5A3A"); box(r, 18, 52, 10, 22, ICE); r(20, 56, 2, 14, WHITE);
  r(22, 6, 2, 8, "#B9843E"); box(r, 11, 86, 24, 6, "#B9843E"); box(r, 6, 91, 34, 9, STONE); r(9, 90, 28, 2, SNOW);
});
export const crates = () => make(38, 30, (g, r) => {
  for (const [x, y] of [[0, 14], [19, 14], [9, 1]]) { box(r, x, y, 19, 16, WOOD); r(x + 2, y + 5, 15, 1, DARK_WOOD); r(x + 2, y + 10, 15, 1, DARK_WOOD); }
  r(10, 0, 17, 3, SNOW); r(1, 13, 8, 2, SNOW); r(29, 13, 8, 2, SNOW);
});
export const barrels = () => make(44, 32, (g, r) => { for (const [x, y] of [[0, 10], [22, 10]]) { box(r, x, y, 21, 22, WOOD); r(x + 2, y + 5, 17, 2, DARK_WOOD); r(x + 2, y + 15, 17, 2, DARK_WOOD); blob(g, x + 10, y, 8, 3, SNOW); } });
export const fishStall = () => make(60, 40, (g, r) => {
  box(r, 0, 14, 60, 12, WHITE); box(r, 3, 25, 54, 15, LIGHT_BLUE); r(5, 31, 50, 1, DEEP_ICE);
  for (let x = 8; x < 52; x += 15) { blob(g, x + 4, 14, 6, 3, x % 2 ? DEEP_ICE : CORAL); r(x + 10, 11, 2, 6, INK); r(x + 1, 13, 2, 1, INK); }
  blob(g, 30, 6, 8, 5, DARK_CORAL); for (const x of [18, 40]) { r(x, 4, 5, 2, DARK_CORAL); r(x + 1, 8, 5, 2, DARK_CORAL); } r(26, 3, 2, 2, INK); r(33, 3, 2, 2, INK);
});
export const bench = () => make(32, 16, (g, r) => { box(r, 0, 3, 32, 7, WOOD); r(2, 2, 28, 2, SNOW); r(3, 10, 3, 6, INK); r(26, 10, 3, 6, INK); });
export const boat = (colour = RED) => make(74, 44, (g, r) => {
  r(34, 2, 3, 28, INK); r(37, 4, 18, 11, INK); r(38, 5, 16, 9, CREAM); r(38, 9, 16, 2, colour);
  blob(g, 37, 33, 35, 9, colour); r(8, 26, 58, 5, INK); r(9, 27, 56, 3, WOOD); box(r, 12, 17, 18, 11, WHITE); r(15, 20, 5, 5, DEEP_ICE); r(22, 20, 5, 5, DEEP_ICE); r(12, 15, 18, 3, SNOW);
  r(6, 36, 62, 2, WHITE);
});

/* ── The new people ── */
interface Look { coat: string; trim: string; hair: string; skin?: string; hat?: "beanie" | "hood" | "band" | "cap" | "bun"; hatColour?: string; scarf?: string; long?: boolean; beard?: boolean; small?: boolean }
/** 14 x 25, facing the viewer. */
export function folkArt(k: Look) {
  return make(14, 25, (_, r) => {
    const top = k.small ? 4 : 0, skin = k.skin ?? "#FFDCC0";
    if (k.hat === "hood") { r(1, top + 1, 12, 12, INK); r(2, top + 2, 10, 10, k.hatColour ?? k.coat); }
    else { r(2, top + 1, 10, 9, INK); r(3, top + 2, 8, 4, k.hair); }
    r(3, top + 4, 8, 7, INK); r(3, top + 4, 8, 6, skin); r(3, top + 4, 8, 2, k.hair); r(3, top + 6, 1, 2, k.hair);
    if (k.long) { r(2, top + 5, 2, 10, k.hair); r(10, top + 5, 2, 10, k.hair); }
    r(5, top + 7, 1, 2, INK); r(8, top + 7, 1, 2, INK);
    if (k.beard) { r(3, top + 9, 8, 3, WHITE); r(5, top + 9, 4, 1, STONE); }
    if (k.hat === "beanie") { r(3, top, 8, 1, INK); r(2, top + 1, 10, 3, k.hatColour!); r(2, top + 3, 10, 1, CREAM); r(6, Math.max(0, top - 1), 2, 2, CREAM); }
    if (k.hat === "cap") { r(3, top + 1, 8, 3, k.hatColour!); r(1, top + 4, 12, 1, INK); }
    if (k.hat === "band") { r(3, top + 3, 8, 2, k.hatColour!); r(11, top + 4, 2, 3, k.hatColour!); }
    if (k.hat === "bun") { r(5, 0, 4, 2, INK); r(5, 1, 4, 2, k.hair); r(9, 2, 2, 2, k.hatColour!); }
    const body = top + 12, legs = 20;
    r(2, body - 1, 10, legs - body + 2, INK); r(3, body, 8, legs - body, k.coat);
    r(1, body + 1, 2, 5, INK); r(11, body + 1, 2, 5, INK); r(1, body + 2, 1, 3, k.coat); r(12, body + 2, 1, 3, k.coat);
    r(1, body + 5, 1, 1, skin); r(12, body + 5, 1, 1, skin);
    r(6, body + 1, 2, legs - body - 1, k.trim); r(3, legs - 1, 8, 1, k.trim);
    if (k.scarf) { r(3, body - 1, 8, 2, k.scarf); r(8, body + 1, 2, 4, k.scarf); }
    r(3, legs + 1, 3, 4, INK); r(8, legs + 1, 3, 4, INK); r(4, legs + 1, 1, 2, "#4B4470"); r(9, legs + 1, 1, 2, "#4B4470");
  });
}
export const FOLK_LOOKS = {
  guide: () => folkArt({ coat: CORAL, trim: CREAM, hair: "#5A3426", hat: "beanie", hatColour: RED, scarf: CREAM, long: true }),
  boy: () => folkArt({ coat: "#4F7BD9", trim: GOLD, hair: INK, hat: "hood", hatColour: "#4F7BD9", scarf: GOLD, small: true }),
  carver: () => folkArt({ coat: "#4B4470", trim: LILAC, hair: "#2A1C18", hat: "band", hatColour: WHITE, skin: "#F0C49C" }),
  fisher: () => folkArt({ coat: "#2F4A7A", trim: DARK_GOLD, hair: "#D8D4DC", hat: "cap", hatColour: "#2A1C18", beard: true, skin: "#E0A87C" }),
  lamp: () => folkArt({ coat: DARK_WISTERIA, trim: PINK, hair: "#75645C", hat: "bun", hatColour: GOLD, scarf: WISTERIA }),
  glass: () => folkArt({ coat: CREAM, trim: DARK_CORAL, hair: "#8A4A2C", hat: "band", hatColour: DARK_CORAL, long: true }),
};

