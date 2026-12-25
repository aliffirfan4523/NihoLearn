/** Pictures and people of the southern Coral Isles, used outdoors and in the rooms. No green: leaves are teal-blue or gold. */
import { BLUE, COCOA, CORAL, CREAM, DARK_CORAL, DARK_GOLD, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, PINK, RED, STONE, WHITE, WOOD, make, type Draw } from "../rooms/api";
import { box, oval } from "../rooms/places-kit";

export const SAND = "#FBE9C4", SAND_DARK = "#E9CF9C", SEA = "#35B5E0", SEA_DEEP = "#2486C4", SEA_LIGHT = "#8FDDF4", FOAM = "#E9FBFF";
export const TILE = "#D9553A", TILE_DARK = "#8F2F20", LEAF = "#2F8FA8", LEAF_LIGHT = "#5CC0D0", CORAL_STONE = "#E8DDD0", CORAL_SHADE = "#B8A89C";

/* ── People: 14 x 25, facing the viewer ── */
interface Figure {
  skin?: string; hair: string; top: string; low: string;
  style: "short" | "bun" | "pony" | "bald";
  /** A wide straw hat, or a cloth tied round the head. */
  hat?: "straw" | "cloth"; cloth?: string;
  /** A flower pattern on the shirt, a long beard, an apron, bare legs. */
  flowers?: string; beard?: boolean; apron?: string; shorts?: boolean; small?: boolean;
}
export const figure = (f: Figure) => () => make(14, 25, (_, r) => {
  const skin = f.skin ?? "#F2C49B", d = f.small ? 3 : 0;
  // Head.
  box(r, 2, 1 + d, 10, 11, skin);
  if (f.style !== "bald") { r(2, 1 + d, 10, 3, f.hair); r(2, 4 + d, 1, 4, f.hair); r(11, 4 + d, 1, 4, f.hair); r(3, 1 + d, 8, 1, f.hair); }
  else { r(2, 5 + d, 1, 4, f.hair); r(11, 5 + d, 1, 4, f.hair); }
  if (f.style === "bun") { box(r, 4, 0, 6, 4, f.hair); r(5, 0, 4, 1, GOLD); }
  if (f.style === "pony") { box(r, 10, 2 + d, 4, 9, f.hair); r(11, 4 + d, 2, 1, CORAL); }
  r(4, 7 + d, 1, 2, INK); r(9, 7 + d, 1, 2, INK); r(3, 9 + d, 2, 1, PINK); r(9, 9 + d, 2, 1, PINK); r(6, 10 + d, 2, 1, "#B5533F");
  if (f.beard) { r(4, 10 + d, 6, 3, WHITE); r(5, 13 + d, 4, 2, WHITE); r(6, 10 + d, 2, 1, "#B5533F"); }
  if (f.hat === "straw") { r(0, 3 + d, 14, 3, INK); r(1, 4 + d, 12, 1, "#E4C28E"); box(r, 3, d, 8, 4, "#E4C28E"); r(4, 2 + d, 6, 1, f.cloth ?? RED); }
  if (f.hat === "cloth") { r(2, 1 + d, 10, 4, INK); r(3, 2 + d, 8, 2, f.cloth ?? BLUE); r(5, 2 + d, 1, 1, WHITE); r(8, 3 + d, 1, 1, WHITE); r(12, 3 + d, 2, 3, f.cloth ?? BLUE); }
  // Body.
  const top = 12 + d, tall = f.small ? 5 : 7;
  box(r, 2, top, 10, tall, f.top); r(0, top + 1, 2, 4, INK); r(12, top + 1, 2, 4, INK); r(1, top + 1, 1, 3, f.top); r(12, top + 1, 1, 3, f.top); r(1, top + 4, 1, 1, skin); r(12, top + 4, 1, 1, skin);
  if (f.flowers) for (const [x, y] of [[4, 1], [9, 2], [5, 4], [8, 5]]) if (y < tall - 1) r(x, top + y, 2, 1, f.flowers);
  if (f.apron) { r(4, top + 2, 6, tall - 2, f.apron); r(5, top, 1, 2, f.apron); r(8, top, 1, 2, f.apron); }
  const legs = top + tall - 1;
  box(r, 3, legs, 8, 25 - legs, f.shorts ? skin : f.low); if (f.shorts) r(4, legs + 1, 6, 2, f.low);
  r(7, legs + (f.shorts ? 3 : 1), 1, 25 - legs, INK); r(3, 24, 4, 1, INK); r(8, 24, 4, 1, INK);
});

/** The five new characters. */
export const genzou = figure({ hair: "#E4DCD8", top: "#4B4470", low: "#75645C", style: "bald", beard: true, flowers: LIGHT_BLUE });
export const umeko = figure({ hair: "#857A80", top: "#F5B85A", low: "#7657B8", style: "bun", apron: CREAM, flowers: RED });
export const kaita = figure({ skin: "#D99C6C", hair: "#3A2C3C", top: BLUE, low: "#4B4470", style: "short", hat: "straw", cloth: DARK_CORAL, flowers: WHITE });
export const shiori = figure({ skin: "#C98A5E", hair: "#5A2F20", top: "#2A3A6A", low: "#2A3A6A", style: "pony", flowers: CORAL });
export const riku = figure({ skin: "#D99C6C", hair: "#2F2638", top: CORAL, low: BLUE, style: "short", shorts: true, small: true, hat: "cloth", cloth: GOLD });

/** The glass boat's captain, Riku's grandfather. He is only seen aboard. */
export const captain = figure({ skin: "#C98A5E", hair: "#E4DCD8", top: WHITE, low: "#2A3A6A", style: "short", beard: true, hat: "cloth", cloth: SEA_DEEP });

/* ── Buildings and things ── */
/** A lion that guards a roof, sitting and facing the viewer: a curly mane, big eyes, fangs. */
export const lionArt = (big = false) => {
  const s = big ? 2 : 1;
  return make(18 * s, 18 * s, (g, r) => {
    g.scale(s, s);
    // Haunches, tail and front paws.
    oval(g, 9, 14, 7.5, 4, INK); oval(g, 9, 14, 6.5, 3, "#E08A4A"); box(r, 14, 6, 4, 8, "#B8543A");
    for (const x of [4, 10]) box(r, x, 13, 4, 5, "#F0A45C");
    // The mane: a ring of curls.
    for (let i = 0; i < 10; i++) { const x = 9 + Math.cos(i * 0.628) * 5.6, y = 7 + Math.sin(i * 0.628) * 5; oval(g, x, y, 2.8, 2.8, INK); oval(g, x, y, 1.9, 1.9, "#B8543A"); }
    oval(g, 9, 7, 5, 5, "#F0A45C");
    r(5, 4, 3, 3, WHITE); r(10, 4, 3, 3, WHITE); r(6, 5, 1, 2, INK); r(11, 5, 1, 2, INK);
    r(8, 7, 2, 2, GOLD);
    r(5, 9, 8, 3, INK); r(6, 10, 6, 1, RED); r(6, 9, 1, 2, WHITE); r(11, 9, 1, 2, WHITE);
  });
};
/** A low house with a heavy red tile roof, white lines of plaster, and a lion on top. The doorway is in the middle. */
export const redHouse = (w = 96, wall = "#F3DCC0", open = true) => make(w, 70, (g, r) => {
  const mid = w / 2;
  box(r, 8, 36, w - 16, 34, wall);
  for (let x = 14; x < w - 12; x += 13) r(x, 38, 1, 30, "rgba(42,28,24,.25)");
  // Sliding screens to each side, and the doorway.
  if (open) for (const x of [14, w - 36]) { box(r, x, 43, 22, 18, "#FFE9B8"); r(x + 7, 44, 1, 16, DARK_WOOD); r(x + 14, 44, 1, 16, DARK_WOOD); r(x + 1, 52, 20, 1, DARK_WOOD); }
  box(r, mid - 10, 42, 20, 28, "#4B2A20"); r(mid - 8, 44, 7, 24, DARK_WOOD); r(mid + 1, 44, 7, 24, DARK_WOOD); r(mid - 1, 44, 2, 26, "#1F1410");
  r(10, 66, w - 20, 4, WOOD); r(10, 66, w - 20, 1, INK);
  // The roof: tiles in rows with white plaster between them.
  for (let y = 0; y < 28; y++) {
    const half = Math.min(mid, mid - 20 + y * 1.1);
    r(mid - half, 10 + y, half * 2, 1, TILE); r(mid - half, 10 + y, 1, 1, INK); r(mid + half - 1, 10 + y, 1, 1, INK);
  }
  for (let x = 6; x < w - 4; x += 8) { const from = Math.max(12, 10 + Math.ceil((Math.abs(x - mid) - (mid - 20)) / 1.1)); r(x, from, 2, 36 - from, WHITE); r(x + 2, from, 1, 36 - from, TILE_DARK); }
  box(r, 20, 7, w - 40, 6, WHITE); r(22, 11, w - 44, 1, CORAL_SHADE);
  r(0, 36, w, 4, INK); for (let x = 1; x < w - 4; x += 8) { r(x, 37, 6, 2, TILE); r(x + 2, 39, 2, 2, WHITE); }
  g.drawImage(lionArt(), mid - 9, -5);
});
/** Wall of coral stones. */
export const coralWall = (w: number) => make(w, 18, (g, r) => {
  r(0, 4, w, 14, INK); r(0, 5, w, 12, CORAL_SHADE);
  for (let row = 0; row < 3; row++) for (let x = 1 - (row % 2) * 5; x < w; x += 10) { oval(g, x + 5, 5 + row * 5, 5.2, 3.4, INK); oval(g, x + 5, 5 + row * 5, 4.2, 2.5, (x + row) % 3 ? CORAL_STONE : "#D8C8BA"); r(x + 3, 4 + row * 5, 2, 1, WHITE); }
});
export const palmArt = (gold = false) => make(40, 56, (g, r) => {
  const [leaf, light] = gold ? [DARK_GOLD, GOLD] : [LEAF, LEAF_LIGHT];
  for (let y = 14; y < 56; y += 5) { const x = 18 + Math.round(Math.sin(y / 14) * 2); r(x - 1, y, 7, 5, INK); r(x, y, 5, 4, "#A87F56"); r(x, y, 5, 1, "#C9A06E"); }
  for (const [dx, dy] of [[-18, 6], [-14, -6], [-4, -11], [8, -10], [16, -3], [18, 8]]) for (let i = 1; i <= 10; i++) {
    const x = 20 + (dx * i) / 10, y = 15 + (dy * i) / 10 + (i * i) / 20;
    oval(g, x, y, 3.6 - i * 0.2, 3 - i * 0.16, INK); r(x - 2 + i / 6, y - 1, 4 - i / 3, 2, i % 3 ? leaf : light);
  }
  oval(g, 18, 17, 3, 3, "#7A4B3A"); oval(g, 23, 18, 3, 3, DARK_WOOD);
});
export const hibiscusArt = (petal = RED) => make(30, 22, (g, r) => {
  for (const [x, y, s] of [[8, 14, 8], [21, 15, 8], [15, 10, 9]]) { oval(g, x, y, s, s - 2, INK); oval(g, x, y, s - 1, s - 3, LEAF); }
  for (const [x, y] of [[7, 10], [18, 6], [23, 15], [12, 17]]) {
    for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) oval(g, x + ox, y + oy, 2.2, 2.2, petal);
    r(x - 1, y - 1, 2, 2, TILE_DARK); r(x + 1, y - 3, 1, 3, GOLD);
  }
});
/** The great tree of the village: many trunks and a wide, dark teal crown. */
export const banyanArt = () => make(110, 92, (g, r) => {
  for (const [x, w] of [[34, 10], [48, 16], [68, 9], [28, 3], [82, 3], [62, 3]]) { box(r, x, 40, w, 52, "#8F6A4A"); r(x + 1, 41, 1, 50, "#C9A06E"); }
  r(22, 89, 66, 3, COCOA);
  for (const [x, y, rx, ry] of [[55, 26, 40, 25], [24, 38, 23, 17], [87, 38, 22, 17], [40, 18, 22, 15], [72, 18, 22, 15]]) { oval(g, x, y, rx + 1, ry + 1, INK); oval(g, x, y, rx, ry, "#24718C"); oval(g, x - 3, y - 3, rx - 6, ry - 6, LEAF); }
  for (let i = 0; i < 130; i++) r(14 + ((i * 41) % 82), 8 + ((i * 23) % 40), 3, 2, i % 3 ? LEAF_LIGHT : "#1D5A74");
  for (let x = 16; x < 100; x += 9) r(x, 46, 1, 8 + (x % 17), "#A87F56");
});
/** A water buffalo, side on. */
export const buffaloArt = (way: 1 | -1 = 1) => make(46, 34, (g, r) => {
  if (way < 0) { g.translate(46, 0); g.scale(-1, 1); }
  const hide = "#6E6470", shade = "#4B4450";
  for (const x of [7, 13, 24, 29]) { r(x, 24, 5, 10, INK); r(x + 1, 24, 3, 9, shade); }
  oval(g, 19, 20, 17, 10, INK); oval(g, 19, 20, 16, 9, hide); r(10, 13, 14, 2, "#8A808C"); r(1, 16, 2, 12, INK);
  oval(g, 37, 17, 8, 8, INK); oval(g, 37, 17, 7, 7, hide); box(r, 37, 18, 9, 8, "#8A808C"); r(43, 21, 1, 2, INK); r(38, 15, 2, 2, INK);
  // Long horns that sweep out and curl up.
  for (const [colour, wide] of [[INK, 5], [CREAM, 3]] as const) {
    g.strokeStyle = colour; g.lineWidth = wide; g.lineCap = "round";
    g.beginPath(); g.moveTo(34, 11); g.quadraticCurveTo(25, 10, 27, 3); g.moveTo(40, 11); g.quadraticCurveTo(46, 10, 43, 3); g.stroke();
  }
  oval(g, 31, 14, 3, 2, INK); r(26, 22, 6, 3, RED);
});
/** The cart it pulls, with a tiled sunshade and seats. */
export const cartArt = () => make(58, 48, (g, r) => {
  for (const x of [8, 46]) r(x, 10, 3, 24, DARK_WOOD);
  box(r, 2, 2, 54, 10, TILE); for (let x = 6; x < 52; x += 7) r(x, 3, 2, 8, WHITE); r(2, 11, 54, 2, INK);
  box(r, 4, 26, 50, 12, WOOD); r(6, 30, 46, 1, DARK_WOOD); box(r, 12, 20, 14, 7, BLUE); box(r, 30, 20, 14, 7, RED);
  for (const x of [16, 42]) { oval(g, x, 38, 10, 10, INK); oval(g, x, 38, 8, 8, DARK_WOOD); oval(g, x, 38, 6, 6, "#C9A06E"); r(x - 7, 37, 14, 2, DARK_WOOD); r(x - 1, 31, 2, 14, DARK_WOOD); oval(g, x, 38, 2, 2, INK); }
});
/** A small wooden boat, seen from a little above. */
export const sabaniArt = (c = CORAL) => make(52, 22, (g, r) => {
  oval(g, 26, 11, 25, 8, INK); oval(g, 26, 10, 23.5, 6.5, c); oval(g, 26, 10, 18, 4, DARK_WOOD);
  r(17, 7, 3, 7, WOOD); r(32, 7, 3, 7, WOOD); r(6, 14, 40, 1, WHITE); r(4, 19, 36, 1, FOAM); r(20, 21, 20, 1, FOAM);
});
/** The glass-bottomed boat, with a striped awning. */
export const glassBoatArt = () => make(76, 46, (g, r) => {
  for (const x of [14, 60]) r(x, 10, 2, 22, DARK_WOOD);
  box(r, 8, 4, 60, 9, WHITE); for (let x = 12; x < 64; x += 12) r(x, 5, 6, 7, BLUE);
  oval(g, 38, 33, 37, 11, INK); oval(g, 38, 32, 35.5, 9.5, WHITE); oval(g, 38, 31, 30, 6, DARK_WOOD);
  box(r, 24, 27, 28, 8, SEA_LIGHT); r(27, 29, 5, 1, WHITE); r(38, 31, 3, 2, GOLD); r(44, 30, 4, 2, CORAL);
  r(5, 37, 66, 3, BLUE); r(10, 44, 56, 2, FOAM);
});
/** A rock in the sea with a window through it. */
export const windowRock = () => make(90, 70, (g, r) => {
  oval(g, 45, 42, 40, 30, INK); oval(g, 45, 42, 39, 29, "#B8A89C"); oval(g, 36, 30, 22, 14, CORAL_STONE);
  oval(g, 50, 46, 14, 17, INK); oval(g, 50, 46, 12.5, 15.5, SEA_LIGHT); r(38, 52, 24, 8, SEA); r(40, 55, 14, 1, FOAM);
  for (let i = 0; i < 60; i++) { const x = 10 + ((i * 37) % 68), y = 24 + ((i * 19) % 36); if (Math.hypot(x - 50, y - 46) > 18) r(x, y, 3, 1, i % 2 ? "#8F8078" : WHITE); }
  for (const [x, y] of [[30, 12], [42, 9], [58, 13]]) { oval(g, x, y, 9, 6, INK); oval(g, x, y, 8, 5, LEAF); r(x - 3, y - 3, 4, 2, LEAF_LIGHT); }
  r(4, 66, 82, 2, FOAM); r(14, 69, 30, 1, FOAM); r(56, 69, 22, 1, FOAM);
});
/** A stall or hut front with a striped awning; `put` draws what is on the counter. */
export const stallArt = (stripe: string, wall: string, put: (r: Draw, g: CanvasRenderingContext2D) => void) => make(66, 56, (g, r) => {
  for (const x of [4, 59]) r(x, 14, 3, 40, DARK_WOOD);
  box(r, 7, 16, 52, 26, wall); r(9, 18, 48, 2, "rgba(42,28,24,.25)");
  box(r, 2, 38, 62, 18, WOOD); r(3, 40, 60, 2, DARK_WOOD); for (let x = 12; x < 60; x += 12) r(x, 43, 1, 12, DARK_WOOD);
  box(r, 0, 4, 66, 12, WHITE); for (let x = 1; x < 62; x += 16) r(x, 5, 8, 10, stripe);
  for (let x = 0; x < 62; x += 8) { r(x + 1, 16, 6, 2, (x / 8) % 2 ? stripe : WHITE); r(x + 2, 18, 4, 1, INK); }
  r(20, 0, 26, 4, INK); r(21, 1, 24, 3, GOLD);
  put(r, g);
});
export const juiceStall = () => stallArt(GOLD, CREAM, (r, g) => {
  for (const [x, y] of [[13, 36], [19, 36], [16, 32]]) { oval(g, x, y, 3.6, 3.6, INK); oval(g, x, y, 2.8, 2.8, "#F5D33A"); r(x - 1, y - 2, 1, 1, WHITE); }
  for (const x of [34, 46]) { box(r, x, 27, 8, 11, "#FFF0A0"); r(x + 1, 28, 6, 2, WHITE); r(x + 5, 22, 1, 6, RED); }
});
export const diveShop = () => make(112, 82, (g, r) => {
  box(r, 4, 24, 104, 58, WHITE); r(5, 70, 102, 11, LIGHT_BLUE);
  box(r, 0, 12, 112, 14, SEA_DEEP); for (let x = 6; x < 104; x += 14) { r(x, 18, 6, 2, SEA_LIGHT); r(x + 6, 20, 6, 2, SEA_LIGHT); }
  // A mask and snorkel over the door.
  box(r, 44, 0, 24, 14, CORAL); box(r, 47, 3, 8, 7, SEA_LIGHT); box(r, 57, 3, 8, 7, SEA_LIGHT); r(70, 0, 3, 14, INK); r(71, 1, 1, 12, GOLD);
  box(r, 46, 42, 22, 40, DARK_WOOD); box(r, 49, 46, 16, 16, SEA_LIGHT); r(63, 66, 2, 3, GOLD);
  box(r, 10, 36, 28, 26, SEA_LIGHT); r(12, 38, 8, 2, WHITE);
  for (const [x, c] of [[76, BLUE], [86, CORAL], [96, GOLD]] as const) { box(r, x, 34, 8, 24, c); r(x + 1, 36, 6, 6, c); r(x - 1, 56, 10, 8, INK); r(x, 57, 8, 6, c); }
  for (const x of [18, 28]) { oval(g, x, 72, 5, 9, INK); oval(g, x, 72, 4, 8, "#9A93B0"); r(x - 1, 61, 3, 3, DARK_WOOD); }
});
export const beachCafe = () => make(128, 84, (g, r) => {
  box(r, 10, 30, 108, 46, "#FFF3DC"); for (let x = 16; x < 116; x += 9) r(x, 31, 1, 44, "#E8C9A0");
  for (let y = 0; y < 28; y++) { const wide = 76 + y * 2; r(64 - wide / 2, 4 + y, wide, 1, y % 5 === 4 ? "#8F6A4A" : "#D9AE72"); r(64 - wide / 2, 4 + y, 1, 1, INK); r(63 + wide / 2, 4 + y, 1, 1, INK); }
  for (let i = 0; i < 90; i++) r(30 + ((i * 29) % 68), 6 + ((i * 17) % 22), 1, 3, "#F4E4BC");
  r(0, 32, 128, 2, INK);
  box(r, 20, 42, 40, 20, "#4B2A20"); r(22, 44, 36, 2, GOLD); for (const x of [26, 36, 46]) { box(r, x, 50, 6, 10, [SEA_LIGHT, "#FFF0A0", PINK][(x - 26) / 10]); r(x + 4, 46, 1, 5, RED); }
  box(r, 18, 60, 44, 6, WOOD);
  box(r, 76, 40, 30, 36, DARK_WOOD); box(r, 79, 44, 11, 14, SEA_LIGHT); box(r, 92, 44, 11, 14, SEA_LIGHT);
  r(4, 76, 120, 8, INK); r(5, 77, 118, 6, WOOD); for (let x = 16; x < 124; x += 14) r(x, 77, 1, 6, DARK_WOOD);
  g.fillStyle = INK; oval(g, 112, 20, 9, 9, INK); oval(g, 112, 20, 8, 8, CORAL); oval(g, 112, 20, 3, 3, GOLD);
});
export const ticketHut = () => make(62, 64, (g, r) => {
  box(r, 6, 22, 50, 42, LIGHT_BLUE); for (let x = 12; x < 54; x += 8) r(x, 23, 1, 40, "#7FA3F0");
  for (let y = 0; y < 22; y++) { const wide = 22 + y * 1.9; r(31 - wide / 2, 2 + y, wide, 1, y % 5 === 4 ? TILE_DARK : TILE); r(31 - wide / 2, 2 + y, 1, 1, INK); r(30 + wide / 2, 2 + y, 1, 1, INK); }
  r(0, 23, 62, 2, INK); box(r, 14, 30, 34, 18, "#4B2A20"); box(r, 11, 47, 40, 5, WOOD);
  box(r, 24, 8, 14, 9, CREAM); oval(g, 31, 13, 5, 2, BLUE); r(30, 9, 2, 4, INK);
});
/** A round table under a parasol. */
export const umbrellaTable = (c: string) => make(34, 36, (g, r) => {
  r(16, 8, 2, 26, DARK_WOOD); oval(g, 17, 9, 16.5, 8.5, INK); oval(g, 17, 8, 15, 7, c); r(2, 11, 30, 1, WHITE); for (const x of [8, 17, 25]) r(x, 3, 2, 8, WHITE); r(16, 0, 2, 2, INK);
  oval(g, 17, 26, 11, 4, INK); oval(g, 17, 25, 10, 3, CREAM); box(r, 1, 27, 6, 7, WOOD); box(r, 27, 27, 6, 7, WOOD);
});
export const netRack = () => make(46, 30, (g, r) => {
  for (const x of [1, 42]) r(x, 2, 3, 28, DARK_WOOD);
  r(0, 3, 46, 2, INK);
  for (let x = 6; x < 40; x += 5) r(x, 5, 1, 18, "#75645C");
  for (let y = 8; y < 24; y += 5) r(5, y, 36, 1, "#75645C");
  for (const [x, y] of [[9, 22], [23, 24], [36, 21]]) { oval(g, x, y, 4, 4, INK); oval(g, x, y, 3, 3, SEA_LIGHT); r(x - 2, y - 2, 1, 1, WHITE); }
});
/** Sugar cane ready to cut, gold. */
export const caneArt = () => make(28, 34, (_, r) => {
  for (let x = 2; x < 26; x += 5) { const top = 6 + ((x * 3) % 7); r(x, top, 3, 34 - top, INK); r(x + 1, top, 1, 34 - top, GOLD); for (let y = top + 5; y < 32; y += 7) r(x, y, 3, 1, DARK_GOLD); r(x - 2, top - 3, 3, 4, "#FFD98A"); r(x + 2, top - 5, 2, 6, GOLD); }
});
export const jarArt = () => make(16, 20, (g, r) => { oval(g, 8, 13, 8, 7, INK); oval(g, 8, 13, 7, 6, "#9B5A3C"); box(r, 4, 2, 8, 6, "#7A4B3A"); r(3, 10, 3, 2, "#C9856A"); });
export const flagPole = () => make(18, 40, (_, r) => { r(1, 0, 2, 40, DARK_WOOD); box(r, 3, 2, 14, 24, RED); r(5, 5, 10, 2, WHITE); r(5, 10, 10, 8, WHITE); r(7, 12, 6, 4, SEA); });
export const lampPost = () => make(14, 36, (_, r) => { r(5, 10, 4, 26, INK); r(6, 11, 2, 24, DARK_WOOD); box(r, 1, 0, 12, 13, "#FFE0A8"); r(0, 0, 14, 3, TILE); r(6, 3, 2, 9, DARK_WOOD); });
export const shellArt = () => make(12, 9, (g, r) => { oval(g, 6, 5, 5.5, 4, INK); oval(g, 6, 5, 4.5, 3, PINK); for (const x of [4, 6, 8]) r(x, 3, 1, 5, DEEP_PINK); });
export const starfishArt = () => make(13, 12, (_, r) => { r(5, 0, 3, 11, CORAL); r(1, 4, 11, 3, CORAL); r(2, 9, 3, 3, CORAL); r(8, 9, 3, 3, CORAL); r(6, 5, 1, 1, CREAM); });
export const crabArt = () => make(16, 11, (g, r) => { oval(g, 8, 6, 5, 4, INK); oval(g, 8, 6, 4, 3, RED); r(1, 1, 3, 4, RED); r(12, 1, 3, 4, RED); r(6, 3, 1, 2, WHITE); r(9, 3, 1, 2, WHITE); for (const x of [2, 4, 11, 13]) r(x, 9, 1, 2, TILE_DARK); });
export const stonePost = () => make(14, 16, (_, r) => { box(r, 1, 6, 12, 10, STONE); box(r, 0, 3, 14, 5, CORAL_STONE); });
export const bigLion = () => make(36, 52, (g, r) => { box(r, 2, 34, 32, 18, CORAL_STONE); r(4, 40, 28, 1, CORAL_SHADE); r(4, 46, 28, 1, CORAL_SHADE); g.drawImage(lionArt(true), 2, 1); });
/** A gate of red wood under a tiled roof, with the lane passing through it. */
export const redGate = () => make(116, 82, (g, r) => {
  for (const x of [14, 38, 68, 92]) { box(r, x, 30, 10, 52, RED); r(x + 2, 32, 2, 48, "#F06A7B"); box(r, x - 2, 74, 14, 8, CORAL_STONE); }
  box(r, 8, 30, 100, 9, TILE_DARK); box(r, 44, 31, 28, 14, "#4B2A20"); for (const x of [49, 56, 63]) r(x, 35, 4, 6, GOLD);
  for (let y = 0; y < 24; y++) { const half = Math.min(58, 36 + y * 1.1); r(58 - half, 8 + y, half * 2, 1, TILE); r(58 - half, 8 + y, 1, 1, INK); r(57 + half, 8 + y, 1, 1, INK); }
  for (let x = 8; x < 112; x += 9) { r(x, 13, 2, 17, WHITE); r(x + 2, 13, 1, 17, TILE_DARK); }
  box(r, 26, 5, 64, 6, WHITE); r(0, 30, 116, 3, INK);
  g.drawImage(lionArt(), 18, -4); g.drawImage(lionArt(), 82, -4);
});
/** Branching coral. */
export const coralArt = (c: string) => make(34, 30, (g, r) => {
  oval(g, 17, 27, 16, 3, "#B8A89C");
  const arms = [[17, 27, 8, 16], [8, 16, 4, 7], [8, 16, 11, 6], [17, 27, 18, 8], [18, 16, 14, 4], [18, 14, 23, 4], [17, 27, 27, 17], [27, 17, 31, 8], [27, 17, 24, 11]];
  g.lineCap = "round";
  for (const [colour, wide] of [[INK, 6], [c, 4]] as const) { g.strokeStyle = colour; g.lineWidth = wide; g.beginPath(); for (const [a, b, x, y] of arms) { g.moveTo(a, b); g.lineTo(x, y); } g.stroke(); }
  for (const [, , x, y] of arms) r(x - 1, y - 1, 2, 2, WHITE);
});
/** A woven floor mat with a cloth edge, for the rooms. */
export const tatamiArt = (w: number, h: number) => make(w, h, (_, r) => {
  r(0, 0, w, h, "#E4C98A");
  for (let y = 3; y < h - 2; y += 3) r(1, y, w - 2, 1, "#D5B772");
  for (let x = 0; x <= w - 3; x += Math.floor((w - 3) / 3)) r(x, 0, 3, h, "#7A4B3A");
  r(0, 0, w, 1, INK); r(0, h - 1, w, 1, INK);
});
/** Air tanks standing in a row, and wetsuits on a rail. */
export const tanksArt = () => make(44, 30, (g, r) => { for (const x of [2, 16, 30]) { box(r, x, 6, 12, 24, GOLD); r(x + 2, 8, 2, 20, "#FFD98A"); box(r, x + 3, 1, 6, 6, "#9A93B0"); r(x + 1, 16, 10, 3, BLUE); } });
export const suitsArt = () => make(60, 40, (_, r) => {
  r(0, 1, 60, 2, INK); r(1, 2, 2, 38, DARK_WOOD); r(57, 2, 2, 38, DARK_WOOD);
  for (const [x, c] of [[8, "#2A3A6A"], [24, DARK_CORAL], [40, "#2A3A6A"]] as const) { r(x + 5, 3, 1, 3, INK); box(r, x, 5, 12, 20, c); box(r, x + 1, 24, 5, 13, c); box(r, x + 6, 24, 5, 13, c); r(x + 5, 7, 2, 14, SEA_LIGHT); }
});
