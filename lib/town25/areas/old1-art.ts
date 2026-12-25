/** The pictures of old1 outdoors: the temple and its stage rail, the golden pavilion, townhouses, a pagoda, new faces. */
import { picture } from "@/lib/street/scenery";
import type { PixelGrid } from "@/lib/street/pixels";
import { art, make, COCOA, CORAL, CREAM, DARK_CORAL, DARK_GOLD, DARK_WISTERIA, DARK_WOOD, DEEP_PINK, GOLD, INK, LILAC, PINK, RED, STONE, WHITE, WISTERIA, WOOD, type Draw } from "../rooms/api";
import { box, oval } from "../rooms/places-kit";

/** Grey-purple tiles. */
export const ROOF = "#5C5478", ROOF_LIGHT = "#8279A0", ROOF_DARK = "#3B3454";

/** A deep tiled roof: `top` wide at the ridge, `foot` wide at the eaves, with turned-up ends. */
function roof(r: Draw, cx: number, y: number, top: number, foot: number, tall: number) {
  for (let i = 0; i < tall; i++) {
    const t = i / (tall - 1), half = Math.round(top / 2 + (foot - top) / 2 * t * t);
    r(cx - half - 1, y + i, half * 2 + 2, 1, INK);
    r(cx - half, y + i, half * 2, 1, i % 4 === 3 ? ROOF_DARK : ROOF);
    for (let x = cx - half + 4; x < cx + half - 2; x += 7) r(x, y + i, 1, 1, ROOF_LIGHT);
  }
  r(cx - foot / 2 - 4, y + tall - 5, 5, 4, INK); r(cx + foot / 2 - 1, y + tall - 5, 5, 4, INK);
  r(cx - top / 2 - 3, y - 3, top + 6, 4, INK); r(cx - top / 2 - 1, y - 2, top + 2, 2, ROOF_LIGHT);
  r(cx - foot / 2, y + tall, foot, 2, INK);
}

/** The temple's main hall, with red pillars, a gong on a rope and a lit inside. */
export const hall = () => make(184, 112, (g, r) => {
  roof(r, 92, 8, 92, 172, 40);
  r(72, 0, 4, 6, GOLD); r(108, 0, 4, 6, GOLD);
  box(r, 20, 50, 144, 62, CREAM);
  r(21, 51, 142, 8, "rgba(42,28,24,.3)");
  for (const x of [20, 46, 66, 112, 132, 158]) { box(r, x, 50, 7, 62, RED); r(x + 1, 52, 2, 58, "#F06A7B"); }
  box(r, 20, 58, 144, 6, DARK_CORAL);
  box(r, 73, 66, 39, 46, "#3A2430"); r(83, 82, 19, 24, DARK_GOLD); oval(g, 92, 80, 6, 7, GOLD); oval(g, 92, 93, 10, 9, GOLD); r(78, 100, 29, 5, COCOA);
  for (const x of [29, 141]) { box(r, x, 72, 15, 28, "#FFE0A8"); r(x + 7, 73, 1, 26, DARK_WOOD); for (let y = 79; y < 98; y += 7) r(x + 1, y, 13, 1, DARK_WOOD); }
  // The gong and its rope.
  oval(g, 92, 66, 7, 7, INK); oval(g, 92, 66, 6, 6, "#C9A227"); r(88, 67, 9, 2, DARK_GOLD);
  r(91, 72, 3, 22, WHITE); for (let y = 74; y < 92; y += 5) r(91, y, 3, 2, RED); r(90, 93, 5, 6, GOLD);
  box(r, 70, 40, 44, 14, COCOA); g.fillStyle = GOLD; g.font = "900 9px 'Zen Kaku Gothic New','Noto Sans JP',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("くれないでら", 92, 47.5);
});

/** A low red railing along a wooden stage. */
export const rail = (w: number) => make(w, 14, (_, r) => {
  box(r, 0, 1, w, 4, RED); r(1, 2, w - 2, 1, "#F06A7B"); box(r, 0, 8, w, 3, DARK_CORAL);
  for (let x = 0; x < w - 3; x += 22) { box(r, x, 0, 5, 14, RED); r(x + 1, 0, 3, 2, GOLD); }
});

/** A temple gate: two thick pillars under a roof. */
export const gate = () => make(92, 72, (_, r) => {
  for (const x of [8, 74]) { box(r, x, 30, 10, 42, RED); r(x + 2, 32, 2, 38, "#F06A7B"); box(r, x - 2, 66, 14, 6, STONE); }
  box(r, 6, 26, 80, 9, DARK_CORAL); roof(r, 46, 6, 44, 82, 19);
  box(r, 34, 28, 24, 11, COCOA); r(38, 31, 16, 2, GOLD); r(40, 35, 12, 1, GOLD);
});

/** The golden pavilion: three floors, each smaller, with a golden bird on top. */
export const pavilion = () => make(112, 122, (g, r) => {
  oval(g, 56, 7, 4, 3, INK); oval(g, 56, 7, 3, 2, GOLD); r(59, 2, 4, 5, DARK_GOLD); r(49, 4, 5, 2, GOLD); r(55, 9, 2, 6, INK);
  const floor = (y: number, w: number, h: number) => {
    box(r, 56 - w / 2, y, w, h, GOLD); r(56 - w / 2 + 1, y + 1, w - 2, 2, "#FFE28A");
    for (let x = 56 - w / 2 + 5; x < 56 + w / 2 - 6; x += 10) { r(x, y + 4, 6, h - 9, "#FFF0B8"); r(x + 2, y + 4, 1, h - 9, DARK_GOLD); }
    box(r, 56 - w / 2 - 3, y + h - 5, w + 6, 4, DARK_GOLD);
  };
  roof(r, 56, 14, 8, 52, 13); floor(29, 40, 20);
  roof(r, 56, 49, 32, 78, 13); floor(64, 64, 22);
  roof(r, 56, 85, 52, 100, 11); floor(98, 82, 22);
  box(r, 46, 100, 20, 20, COCOA); r(55, 101, 2, 18, INK); r(52, 110, 2, 2, GOLD); r(58, 110, 2, 2, GOLD);
});

/** A wooden townhouse: tiled roof, lattice upstairs and down, a curtain at the door. `v` varies it. */
export const townhouse = (w: number, v: number) => make(w, 74, (_, r) => {
  const wood = ["#8A5440", "#6E3F32", "#A06A48"][v % 3], cloth = [DARK_CORAL, DARK_WISTERIA, "#C97F1E", RED][v % 4];
  roof(r, w / 2, 5, w - 24, w - 10, 17);
  box(r, 5, 23, w - 10, 19, "#F3DCC0");
  box(r, 10, 26, w - 20, 13, COCOA); for (let x = 13; x < w - 11; x += 4) r(x, 27, 2, 11, v % 2 ? "#FFE0A8" : wood);
  roof(r, w / 2, 42, w - 14, w - 2, 7);
  box(r, 5, 50, w - 10, 24, wood);
  for (let x = 9; x < w - 9; x += 4) r(x, 53, 1, 18, COCOA);
  const dx = v % 2 ? 10 : w - 30;
  box(r, dx, 52, 20, 22, COCOA); r(dx + 3, 56, 14, 17, "#FFE0A8");
  r(dx + 1, 53, 18, 8, cloth); for (const x of [7, 13]) r(dx + x, 56, 1, 5, INK); r(dx + 8, 55, 4, 3, CREAM);
  const lx = v % 2 ? 36 : w - 38;
  r(lx + 2, 50, 1, 3, INK); box(r, lx - 1, 53, 8, 11, CORAL); r(lx, 57, 6, 1, DARK_CORAL); r(lx, 60, 6, 1, DARK_CORAL);
});

/** The five-floored tower. */
export const pagoda = () => make(84, 178, (_, r) => {
  r(40, 0, 4, 26, INK); r(41, 1, 2, 24, GOLD); for (const y of [6, 11, 16]) r(37, y, 10, 2, DARK_GOLD);
  for (let i = 0; i < 5; i++) {
    const y = 24 + i * 29, w = 28 + i * 5;
    box(r, 42 - w / 2, y + 12, w, 19, CREAM);
    for (const x of [42 - w / 2, 42 - 7, 42 + 3, 42 + w / 2 - 4]) r(x, y + 13, 4, 17, RED);
    box(r, 42 - w / 2 - 3, y + 24, w + 6, 4, DARK_CORAL);
    roof(r, 42, y, w - 8, w + 24, 13);
  }
  box(r, 14, 169, 56, 9, STONE);
});

/** A stone water basin with ladles, under no roof. */
export const basin = () => make(36, 22, (g, r) => { box(r, 1, 7, 34, 15, STONE); r(4, 9, 28, 6, "#9DB9F2"); r(6, 10, 8, 1, WHITE); for (const x of [8, 18, 28]) { r(x, 2, 1, 9, DARK_WOOD); oval(g, x, 3, 3, 2, "#E8C9A0"); } });
/** A big incense burner. */
export const burner = () => make(22, 30, (g, r) => { for (const [x, y] of [[8, 2], [10, 5], [13, 1], [12, 8]]) r(x, y, 2, 3, "#E6E0F0"); oval(g, 11, 17, 11, 7, INK); oval(g, 11, 17, 10, 6, "#6F6488"); oval(g, 11, 14, 9, 3, "#D9D0E8"); r(3, 22, 3, 8, INK); r(16, 22, 3, 8, INK); r(7, 18, 8, 2, "#C9A227"); });
/** A rock in raked gravel. */
export const rock = (w: number) => make(w, Math.round(w * 0.7), (g) => { const h = Math.round(w * 0.7); oval(g, w / 2, h * 0.6, w / 2, h * 0.4, INK); oval(g, w / 2, h * 0.58, w / 2 - 1, h * 0.4 - 1, "#857A80"); oval(g, w * 0.42, h * 0.42, w * 0.22, h * 0.18, "#B8ADB0"); });
/** A two-wheeled rickshaw. */
export const rickshaw = () => make(46, 40, (g, r) => {
  box(r, 8, 3, 22, 10, INK); r(9, 4, 20, 5, "#3A2430"); box(r, 10, 12, 20, 14, RED); r(12, 14, 16, 2, "#F06A7B");
  r(28, 22, 18, 3, DARK_WOOD); r(44, 22, 2, 14, DARK_WOOD);
  oval(g, 18, 28, 11, 11, INK); oval(g, 18, 28, 9, 9, "#E8C9A0"); oval(g, 18, 28, 7, 7, COCOA); for (const [w, h] of [[14, 1], [1, 14]]) r(18 - w / 2, 28 - h / 2, w, h, "#E8C9A0"); r(16, 26, 4, 4, GOLD);
});
/** A big red paper umbrella over a bench with a red cloth. */
export const teaSeat = () => make(56, 56, (_, r) => {
  r(27, 16, 2, 34, DARK_WOOD);
  for (let y = 0; y < 16; y++) { const half = 8 + y * 1.25; r(28 - half - 1, 2 + y, half * 2 + 2, 1, INK); r(28 - half, 2 + y, half * 2, 1, RED); }
  for (const x of [-18, -9, 0, 9, 18]) r(28 + x, 13, 1, 5, DARK_CORAL);
  box(r, 4, 40, 48, 8, RED); r(6, 42, 44, 1, CORAL); r(7, 48, 3, 8, INK); r(46, 48, 3, 8, INK); box(r, 12, 34, 7, 7, WHITE); box(r, 34, 36, 12, 5, COCOA); r(36, 36, 3, 3, PINK); r(41, 36, 3, 3, GOLD);
});
/** A red arched bridge's side rail. */
export const bridgeRail = (h: number) => make(6, h, (_, r) => { box(r, 1, 0, 4, h, RED); for (let y = 0; y < h - 4; y += 24) box(r, 0, y, 6, 8, DARK_CORAL); for (let y = 1; y < h - 4; y += 24) r(1, y, 4, 2, GOLD); });

/* ── New faces, 14 x 25 ── */
const face = (name: string, draw: (g: PixelGrid) => void) => () => art(picture(`old1-${name}`, 14, 25, draw));
const eyes = (g: PixelGrid) => g.outline(INK).rect(5, 9, 1, 2, INK).rect(8, 9, 1, 2, INK).rect(4, 11, 1, 1, DEEP_PINK).rect(9, 11, 1, 1, DEEP_PINK);

export const maiko = face("maiko", (g) => {
  g.ellipse(7, 6, 6, 5, "#2A2030");
  g.rect(3, 13, 8, 11, RED).rect(2, 14, 1, 7, RED).rect(11, 14, 1, 7, RED).rect(1, 17, 1, 4, RED).rect(12, 17, 1, 4, RED).rect(3, 16, 8, 3, GOLD).rect(5, 17, 4, 1, DARK_GOLD);
  g.rect(4, 5, 6, 8, "#FFF6F0").rect(3, 3, 8, 3, "#2A2030").rect(3, 6, 1, 4, "#2A2030").rect(10, 6, 1, 4, "#2A2030");
  eyes(g);
  g.rect(6, 11, 2, 1, RED).rect(5, 13, 4, 1, WHITE).rect(2, 3, 3, 2, PINK).rect(2, 5, 1, 3, PINK).rect(10, 2, 2, 2, GOLD).rect(6, 1, 2, 1, RED).rect(4, 22, 2, 1, WISTERIA).rect(9, 21, 2, 1, GOLD).rect(4, 24, 2, 1, COCOA).rect(8, 24, 2, 1, COCOA);
});
export const monk = face("monk", (g) => {
  g.rect(3, 13, 8, 10, "#A9702C").rect(2, 14, 1, 7, "#A9702C").rect(11, 14, 1, 7, "#A9702C").rect(4, 23, 2, 1, COCOA).rect(8, 23, 2, 1, COCOA);
  g.ellipse(7, 8, 4.6, 5.4, "#F2C9A0").rect(3, 7, 8, 6, "#F2C9A0");
  eyes(g);
  g.rect(5, 4, 2, 1, "#FFE6CC").rect(4, 8, 3, 1, WHITE).rect(7, 8, 3, 1, WHITE).rect(6, 12, 2, 1, DARK_WOOD);
  for (let i = 0; i < 7; i++) g.rect(3 + i, 14 + i, 3, 2, DARK_WISTERIA);
  g.rect(5, 16, 1, 1, GOLD).rect(2, 20, 1, 3, COCOA).rect(3, 22, 1, 1, COCOA);
});
export const puller = face("puller", (g) => {
  g.rect(4, 20, 2, 4, INK).rect(8, 20, 2, 4, INK).rect(3, 13, 8, 8, "#31406F").rect(1, 14, 2, 4, "#31406F").rect(11, 14, 2, 4, "#31406F").rect(1, 18, 2, 2, "#D99A6A").rect(11, 18, 2, 2, "#D99A6A");
  g.rect(6, 13, 2, 7, CREAM).rect(3, 17, 8, 2, RED);
  g.rect(3, 5, 8, 8, "#D99A6A").rect(3, 3, 8, 3, "#2A2030").rect(4, 2, 2, 1, "#2A2030").rect(8, 2, 2, 1, "#2A2030");
  eyes(g);
  g.rect(3, 6, 8, 2, WHITE).rect(6, 6, 2, 2, RED).rect(11, 7, 2, 1, WHITE).rect(5, 12, 4, 1, WHITE).rect(3, 23, 3, 1, COCOA).rect(8, 23, 3, 1, COCOA);
});
export const schoolgirl = face("schoolgirl", (g) => {
  g.rect(1, 8, 2, 6, "#5A2F20").rect(11, 8, 2, 6, "#5A2F20");
  g.rect(4, 21, 2, 3, "#FFE0D2").rect(8, 21, 2, 3, "#FFE0D2").rect(3, 14, 8, 5, "#31406F").rect(2, 18, 10, 3, "#31406F").rect(2, 15, 1, 4, "#31406F").rect(11, 15, 1, 4, "#31406F");
  g.rect(3, 6, 8, 8, "#FFE0D2").rect(3, 6, 8, 2, "#5A2F20");
  eyes(g);
  g.rect(3, 3, 8, 3, GOLD).rect(2, 6, 10, 1, GOLD).rect(4, 4, 6, 1, "#FFD98A").rect(5, 14, 4, 1, WHITE).rect(6, 15, 2, 2, RED).rect(6, 12, 2, 1, DARK_CORAL).rect(1, 8, 2, 1, RED).rect(11, 8, 2, 1, RED).rect(4, 24, 2, 1, INK).rect(8, 24, 2, 1, INK);
});

export const paperLamp = () => make(14, 30, (g, r) => { r(6, 14, 2, 16, INK); box(r, 2, 2, 10, 14, "#FFE0A8"); box(r, 0, 0, 14, 4, DARK_WOOD); r(3, 8, 8, 1, DARK_CORAL); r(4, 28, 6, 2, INK); });
export const bench = () => make(32, 16, (_, r) => { box(r, 0, 2, 32, 8, RED); r(2, 4, 28, 1, CORAL); r(3, 10, 3, 6, INK); r(26, 10, 3, 6, INK); });
export const buckets = () => make(30, 24, (g, r) => { for (const [x, y] of [[0, 10], [15, 10], [8, 0]]) { box(r, x, y + 2, 14, 12, WOOD); r(x + 1, y + 5, 12, 1, DARK_WOOD); r(x + 1, y + 10, 12, 1, DARK_WOOD); oval(g, x + 7, y + 3, 6, 2, DARK_WOOD); } r(3, 22, 9, 1, LILAC); });
