import { kanjiThings } from "@/lib/street/kanji-art";
import { katakanaThings } from "@/lib/street/katakana-art";
import { PixelGrid } from "@/lib/street/pixels";
import { picture, type Picture } from "@/lib/street/scenery";
import { fixtureArt, goodArt } from "@/lib/street/town-art";

/** Tama on a walk, and the things inside the houses. Same pixels as the rest of the town, and no green. */

const INK = "#2A1C18";
const COCOA = "#4B2A20";
const WOOD = "#C08A5A";
const DARK_WOOD = "#7A4B3A";
const WHITE = "#FFFFFF";
const CREAM = "#FFF3DC";
const CORAL = "#FF7F5C";
const DARK_CORAL = "#D9553A";
const LIGHT_CORAL = "#FFA98E";
const GOLD = "#FFB938";
const DARK_GOLD = "#C97F1E";
const WISTERIA = "#A98BEB";
const DARK_WISTERIA = "#7657B8";
const LILAC = "#DCCEFC";
const PINK = "#FFC2CF";
const DEEP_PINK = "#F291A8";
const STONE = "#B8ADB0";
const RED = "#D63A4F";
const BLUE = "#4F7BD9";
const LIGHT_BLUE = "#9DB9F2";

export type TamaStep = "stand" | "step" | "stride" | "jump";
export const WALKER_WIDTH = 20;
export const WALKER_HEIGHT = 15;

/** Tama from the side, facing right. */
export const tamaStep = (step: TamaStep): Picture =>
  picture(`tama-walk-${step}`, WALKER_WIDTH, WALKER_HEIGHT, (g) => {
    const up = step === "jump" ? 1 : 0;
    // Tail, body, then the head in front.
    g.rect(2, 3 + up, 2, 3, COCOA).rect(2, 6 + up, 2, 2, WHITE).rect(3, 7, 2, 2, WHITE);
    g.rect(4, 7, 10, 5, WHITE).rect(6, 7, 4, 2, CORAL).rect(10, 7, 2, 1, COCOA);
    const legs = { stand: [5, 7, 11, 13], step: [4, 8, 10, 14], stride: [6, 7, 11, 12], jump: [3, 4, 14, 15] }[step];
    for (const x of legs) g.rect(x, 12 - up, 1, 2, WHITE);
    g.rect(11, 3, 7, 6, WHITE).rect(11, 1, 2, 2, CORAL).rect(16, 1, 2, 2, COCOA).rect(11, 3, 3, 1, CORAL).rect(16, 3, 2, 1, COCOA);
    g.outline(INK);
    g.rect(13, 5, 1, 2, INK).rect(16, 5, 1, 2, INK).rect(12, 7, 1, 1, PINK).rect(17, 7, 1, 1, PINK).rect(14, 7, 2, 1, DEEP_PINK).rect(12, 9, 5, 1, RED).rect(14, 9, 1, 1, GOLD);
  });

const frame = (g: PixelGrid, w: number, h: number, inside: string) => g.rect(0, 0, w, h, INK).rect(1, 1, w - 2, h - 2, DARK_WOOD).rect(2, 2, w - 4, h - 4, inside);

const pane = (g: PixelGrid, w: number, h: number) => g.rect(w / 2 - 1, 2, 1, h - 4, DARK_WOOD).rect(0, h - 2, w, 2, DARK_WOOD);

const fruit = (g: PixelGrid, x: number, y: number) =>
  g.ellipse(x + 3, y + 3.5, 3, 2.6, CORAL).rect(x + 1, y + 2, 1, 1, LIGHT_CORAL).rect(x + 2, y, 2, 1, DARK_WOOD);

/** A card on the wall with this many dots. */
const count = (n: number): [number, number, (g: PixelGrid) => void] => [20, 15, (g) => {
  frame(g, 20, 15, CREAM);
  const across = Math.ceil(n / 2);
  for (let i = 0; i < n; i++) g.rect(10 - across * 1.5 + (i % across) * 3 + 0.5 | 0, 4 + Math.floor(i / across) * 5, 2, 2, i % 2 ? WISTERIA : CORAL);
}];
const arrow = (way: "up" | "down" | "inside"): [number, number, (g: PixelGrid) => void] => [18, 15, (g) => {
  frame(g, 18, 15, LILAC);
  if (way === "inside") return void g.rect(4, 4, 10, 8, DARK_WISTERIA).rect(5, 5, 8, 6, WHITE).rect(7, 6, 4, 4, CORAL);
  for (let j = 0; j < 4; j++) g.rect(8 - j, way === "up" ? 3 + j : 11 - j, 2 + j * 2, 1, DARK_WISTERIA);
  g.rect(8, way === "up" ? 7 : 3, 2, 5, DARK_WISTERIA);
}];

/** A signpost arrow, or one card behind another. */
const way = (to: "right" | "left" | "behind"): [number, number, (g: PixelGrid) => void] => [18, 15, (g) => {
  frame(g, 18, 15, CREAM);
  if (to === "behind") return void g.rect(4, 3, 7, 7, DARK_WISTERIA).rect(8, 6, 7, 7, CORAL);
  g.rect(to === "right" ? 3 : 7, 6, 8, 3, DARK_WISTERIA);
  for (let j = 0; j < 4; j++) g.rect(to === "right" ? 11 + j : 6 - j, 4 + j, 1, 7 - j * 2, DARK_WISTERIA);
}];

const THINGS = {
  ...katakanaThings,
  ...kanjiThings,
  picture: [18, 15, (g) => {
    frame(g, 18, 15, LILAC).ellipse(12, 5, 2, 2, CORAL);
    for (let j = 0; j < 6; j++) g.rect(7 - j, 7 + j, 2 + j * 2, 1, DARK_WISTERIA);
    g.rect(6, 8, 3, 1, WHITE).rect(2, 12, 14, 1, GOLD);
  }],
  blue: [11, 14, (g) => { g.rect(4, 1, 3, 3, BLUE).ellipse(5.5, 8.5, 4.5, 4.5, BLUE).rect(3, 12, 5, 1, BLUE).outline(INK).rect(3, 6, 1, 3, LIGHT_BLUE).rect(5, 9, 3, 1, WHITE); }],
  house: [14, 13, (g) => {
    g.rect(3, 6, 8, 6, CREAM);
    for (let j = 0; j < 5; j++) g.rect(6 - j, 1 + j, 2 + j * 2, 1, CORAL);
    g.outline(INK).rect(6, 8, 2, 4, DARK_WOOD).rect(9, 8, 1, 1, WISTERIA).rect(4, 8, 1, 1, WISTERIA);
  }],
  persimmon: [18, 12, (g) => { fruit(g, 6, 1); fruit(g, 2, 4); fruit(g, 10, 4); g.rect(1, 9, 16, 2, WOOD).outline(INK); }],
  chrysanthemum: [16, 22, (g) => {
    g.rect(7, 8, 1, 7, DARK_GOLD).ellipse(8, 6, 6, 5, GOLD).rect(4, 14, 8, 7, WISTERIA).outline(INK).ellipse(8, 6, 3, 2.4, "#FFD98A").ellipse(8, 6, 1.4, 1.4, DARK_GOLD);
    for (const [x, y] of [[4, 3], [11, 3], [3, 7], [12, 7], [7, 1]]) g.rect(x, y, 1, 2, DARK_GOLD);
    g.rect(5, 16, 6, 1, LILAC);
  }],
  big: [24, 23, (g) => {
    g.ellipse(12, 13, 11, 8.6, CORAL).outline(INK).ellipse(12, 5, 6, 1.6, DARK_WOOD).rect(11, 1, 2, 4, DARK_WOOD).rect(4, 9, 2, 5, LIGHT_CORAL).rect(6, 7, 2, 2, LIGHT_CORAL);
    for (let x = 6; x < 19; x += 2) g.rect(x, 19 + (x > 8 && x < 16 ? 1 : 0), 1, 1, DARK_CORAL);
  }],
  sushi: [20, 10, (g) => {
    for (const [x, c] of [[2, CORAL], [11, GOLD]] as const) g.rect(x, 4, 7, 3, WHITE).rect(x, 2, 7, 2, c);
    g.rect(1, 7, 18, 2, DARK_WOOD).outline(INK).rect(3, 2, 1, 2, LIGHT_CORAL).rect(6, 2, 1, 2, LIGHT_CORAL).rect(14, 2, 2, 5, INK);
  }],
  salmon: [20, 11, (g) => {
    g.ellipse(9, 5.5, 7, 3.4, LIGHT_CORAL).rect(15, 4, 2, 3, LIGHT_CORAL).rect(17, 2, 2, 7, CORAL).outline(INK).rect(4, 4, 1, 1, INK).rect(7, 3, 1, 5, DARK_CORAL);
    for (const x of [9, 11, 13]) g.rect(x, 4, 1, 1, WHITE).rect(x, 6, 1, 1, WHITE);
  }],
  squid: [14, 20, (g) => {
    for (let j = 0; j < 4; j++) g.rect(6 - j, 1 + j, 2 + j * 2, 1, PINK);
    g.rect(4, 5, 6, 7, PINK);
    for (const x of [2, 4, 6, 8, 10]) g.rect(x, 12, 1, x === 2 || x === 10 ? 6 : 4, PINK);
    g.outline(INK).rect(5, 9, 1, 2, INK).rect(8, 9, 1, 2, INK).rect(5, 6, 1, 2, WHITE);
  }],
  clock: [14, 28, (g) => {
    g.rect(2, 1, 10, 26, WOOD).rect(1, 24, 12, 3, WOOD).outline(INK).ellipse(7, 7, 4, 4, WHITE).rect(7, 4, 1, 4, INK).rect(7, 7, 3, 1, INK).rect(4, 13, 6, 9, COCOA).rect(7, 13, 1, 5, GOLD).rect(6, 18, 3, 3, GOLD);
  }],
  desk: [24, 17, (g) => {
    g.rect(1, 7, 22, 3, WOOD).rect(2, 10, 2, 6, DARK_WOOD).rect(14, 10, 8, 6, WOOD).rect(4, 5, 7, 2, WISTERIA).rect(17, 1, 3, 4, GOLD).rect(18, 5, 1, 2, INK).outline(INK).rect(14, 12, 8, 1, DARK_WOOD).rect(17, 11, 2, 1, GOLD).rect(17, 14, 2, 1, GOLD);
  }],
  shoes: [20, 9, (g) => { for (const x of [1, 11]) g.rect(x, 2, 4, 5, RED).rect(x, 4, 8, 3, RED); g.outline(INK); for (const x of [1, 11]) g.rect(x, 7, 8, 1, WHITE).rect(x + 4, 4, 1, 1, WHITE).rect(x + 6, 5, 1, 1, WHITE); }],
  meat: [18, 12, (g) => { g.ellipse(9, 5.5, 7, 4.2, RED).outline(INK).ellipse(9, 5.5, 4.4, 2.2, DEEP_PINK).ellipse(9, 5.5, 1.6, 1.4, WHITE).rect(1, 10, 16, 2, INK).rect(2, 10, 14, 1, WISTERIA); }],
  money: [18, 12, (g) => {
    g.rect(1, 6, 12, 5, LILAC).outline(INK).rect(5, 7, 4, 3, WISTERIA);
    for (const [x, y] of [[13, 8], [12, 4]]) g.ellipse(x, y, 3.6, 3.4, INK).ellipse(x, y, 2.6, 2.4, GOLD).rect(x - 1, y - 1, 1, 2, DARK_GOLD);
  }],
  dog: [21, 18, (g) => {
    g.rect(2, 6, 2, 4, GOLD).rect(4, 8, 11, 6, GOLD).rect(4, 14, 2, 3, GOLD).rect(12, 14, 2, 3, GOLD).rect(11, 3, 8, 7, GOLD).rect(12, 1, 2, 2, DARK_GOLD).rect(17, 1, 2, 2, DARK_GOLD);
    g.outline(INK).rect(5, 12, 9, 2, CREAM).rect(13, 7, 6, 3, CREAM).rect(13, 5, 1, 2, INK).rect(17, 5, 1, 2, INK).rect(15, 7, 2, 1, INK).rect(15, 9, 2, 1, RED).rect(11, 10, 5, 1, RED);
  }],
  flower: [20, 22, (g) => {
    for (const [x, y, c] of [[5, 7, CORAL], [14, 6, WISTERIA], [10, 4, DEEP_PINK]] as const) {
      g.rect(x, y, 1, 9, DARK_GOLD).rect(x - 1, y - 3, 3, 5, c).rect(x - 2, y - 2, 5, 3, c);
    }
    g.rect(4, 14, 12, 7, CREAM).outline(INK).rect(4, 16, 12, 2, CORAL);
    for (const [x, y] of [[5, 6], [14, 5], [10, 3]]) g.rect(x, y, 1, 1, GOLD);
  }],
  bee: [16, 13, (g) => {
    g.ellipse(6, 3.5, 2.6, 2.6, LILAC).ellipse(10, 3.5, 2.6, 2.6, LILAC).ellipse(8, 7.5, 6, 3.6, GOLD).outline(INK);
    for (const x of [5, 8]) g.rect(x, 5, 1, 6, INK);
    g.rect(11, 6, 1, 2, INK).rect(12, 9, 1, 1, CORAL);
  }],
  box: [18, 15, (g) => { g.rect(2, 5, 14, 9, WOOD).rect(1, 3, 16, 3, "#D9A875").outline(INK).rect(8, 3, 2, 11, CORAL).rect(5, 1, 3, 2, CORAL).rect(10, 1, 3, 2, CORAL).rect(2, 6, 14, 1, DARK_WOOD).rect(8, 6, 2, 1, DARK_CORAL); }],
  mochi: [18, 13, (g) => { g.ellipse(9, 7.5, 6, 2.6, WHITE).ellipse(9, 4.5, 4.4, 2.2, WHITE).rect(8, 1, 2, 2, CORAL).rect(2, 10, 14, 2, WOOD).outline(INK).rect(5, 8, 8, 1, LILAC); }],
  beans: [16, 11, (g) => {
    g.rect(2, 5, 12, 3, WISTERIA).rect(4, 8, 8, 2, WISTERIA);
    for (const [x, y] of [[3, 4], [6, 4], [9, 4], [12, 4], [5, 2], [8, 2], [11, 2]]) g.rect(x, y, 2, 2, DARK_GOLD).rect(x, y, 1, 1, GOLD);
    g.outline(INK).rect(3, 6, 10, 1, LILAC);
  }],
  drink: [11, 15, (g) => { g.rect(2, 4, 7, 10, GOLD).rect(2, 4, 7, 2, CREAM).outline(INK).rect(6, 0, 1, 7, CORAL).rect(7, 0, 2, 1, CORAL).rect(3, 7, 1, 5, "#FFD98A").rect(5, 8, 2, 2, WHITE); }],
  bath: [30, 17, (g) => {
    g.rect(1, 5, 28, 11, WOOD).outline(INK).rect(2, 5, 26, 2, LIGHT_BLUE).rect(6, 5, 4, 1, WHITE).rect(18, 6, 5, 1, WHITE);
    for (const x of [6, 12, 18, 24]) g.rect(x, 7, 1, 9, DARK_WOOD);
    g.rect(1, 9, 28, 1, GOLD).rect(1, 14, 28, 1, GOLD).rect(9, 1, 1, 3, WHITE).rect(15, 0, 1, 3, WHITE).rect(21, 1, 1, 3, WHITE);
  }],
  mountain: [26, 16, (g) => {
    frame(g, 26, 16, LIGHT_BLUE);
    for (let j = 0; j < 9; j++) g.rect(12 - j, 4 + j, 3 + j * 2, 1, j < 3 ? WHITE : DARK_WISTERIA);
    g.rect(2, 12, 22, 2, BLUE).rect(5, 12, 4, 1, WHITE).rect(16, 13, 4, 1, WHITE).ellipse(20, 5, 2, 2, CORAL);
  }],
  clothes: [18, 21, (g) => {
    g.rect(8, 1, 2, 3, DARK_WOOD).rect(4, 4, 10, 11, WISTERIA).rect(1, 5, 4, 5, WISTERIA).rect(13, 5, 4, 5, WISTERIA).outline(INK);
    g.rect(7, 4, 1, 4, WHITE).rect(10, 4, 1, 4, WHITE).rect(8, 7, 2, 2, WHITE).rect(4, 10, 10, 2, CORAL).rect(8, 16, 2, 3, DARK_WOOD).rect(5, 19, 8, 2, DARK_WOOD);
  }],
  bird: [18, 28, (g) => {
    g.rect(8, 14, 2, 13, DARK_WOOD).rect(4, 26, 10, 2, DARK_WOOD).rect(3, 13, 12, 1, WOOD);
    g.ellipse(9, 8, 5, 4.4, CORAL).ellipse(13, 5, 3, 3, CORAL).rect(2, 7, 4, 2, DARK_CORAL).outline(INK).rect(13, 4, 1, 1, INK).rect(16, 5, 2, 1, GOLD).ellipse(8, 9, 2.6, 2, DARK_CORAL).rect(11, 9, 2, 2, CREAM);
  }],
  sky: [22, 18, (g) => { frame(g, 22, 18, LIGHT_BLUE).rect(4, 5, 5, 2, WHITE).rect(5, 4, 3, 1, WHITE).rect(13, 9, 5, 2, WHITE).rect(14, 8, 3, 1, WHITE).ellipse(17, 5, 1.6, 1.6, GOLD); pane(g, 22, 18); }],
  blossom: [20, 28, (g) => {
    g.rect(9, 10, 2, 11, DARK_WOOD).ellipse(6, 9, 4.6, 4, PINK).ellipse(14, 8, 4.6, 4, PINK).ellipse(10, 5, 5, 4, PINK).rect(5, 20, 10, 7, WISTERIA).outline(INK).rect(5, 22, 10, 1, LILAC);
    for (const [x, y] of [[5, 7], [9, 3], [13, 6], [16, 9], [8, 9], [11, 6]]) g.rect(x, y, 2, 1, DEEP_PINK).rect(x, y - 1, 1, 1, WHITE);
  }],
  books: [22, 28, (g) => {
    g.rect(1, 1, 20, 26, WOOD).outline(INK);
    [3, 11, 19].forEach((y, row) => {
      g.rect(3, y, 16, 7, COCOA);
      [CORAL, WISTERIA, GOLD, WHITE, DARK_WISTERIA, DEEP_PINK, GOLD].forEach((c, i) => { if ((i + row) % 5 !== 4) g.rect(4 + i * 2, y + 1 + ((i + row) % 2), 2, 6 - ((i + row) % 2), c); });
    });
  }],
  garden: [24, 18, (g) => {
    frame(g, 24, 18, LILAC).ellipse(6, 7, 3, 3, PINK).rect(6, 9, 1, 4, DARK_WOOD).ellipse(18, 8, 3, 2.6, CORAL).rect(17, 10, 1, 3, DARK_WOOD).rect(2, 13, 20, 2, CREAM).ellipse(13, 13, 2, 1.4, STONE);
    pane(g, 24, 18);
  }],
  crocodile: [26, 12, (g) => {
    g.rect(1, 6, 3, 2, DARK_WISTERIA).rect(3, 5, 13, 4, DARK_WISTERIA).rect(14, 3, 6, 6, DARK_WISTERIA).rect(19, 5, 6, 2, DARK_WISTERIA).rect(19, 8, 5, 1, DARK_WISTERIA).rect(5, 9, 2, 2, DARK_WISTERIA).rect(13, 9, 2, 2, DARK_WISTERIA);
    g.outline(INK).rect(17, 4, 1, 1, WHITE);
    for (const x of [5, 8, 11]) g.rect(x, 4, 2, 1, WISTERIA);
    for (const x of [20, 22, 24]) g.rect(x, 7, 1, 1, WHITE);
  }],
  elephant: [24, 17, (g) => { g.ellipse(13, 8, 8, 6, STONE).rect(8, 11, 3, 5, STONE).rect(16, 11, 3, 5, STONE).ellipse(6, 7, 4.5, 4.5, STONE).rect(1, 8, 3, 7, STONE).outline(INK).rect(5, 5, 1, 2, INK).ellipse(9, 7, 2.6, 3.4, LILAC).rect(2, 12, 2, 1, WHITE); }],
  rabbit: [14, 18, (g) => { g.rect(3, 1, 3, 8, WHITE).rect(8, 1, 3, 8, WHITE).ellipse(7, 9, 5, 4, WHITE).ellipse(7, 14, 5, 3.5, WHITE).outline(INK).rect(4, 2, 1, 5, PINK).rect(9, 2, 1, 5, PINK).rect(5, 8, 1, 2, INK).rect(9, 8, 1, 2, INK).rect(7, 11, 1, 1, DEEP_PINK); }],
  pudding: [16, 13, (g) => { g.rect(4, 3, 8, 6, GOLD).rect(3, 6, 10, 3, GOLD).rect(4, 3, 8, 2, DARK_WOOD).rect(7, 1, 2, 2, RED).rect(1, 9, 14, 2, WHITE).outline(INK).rect(5, 6, 1, 2, "#FFD98A"); }],
  pencil: [22, 8, (g) => { g.rect(4, 2, 12, 4, GOLD).rect(16, 2, 2, 4, STONE).rect(18, 2, 2, 4, PINK).rect(2, 3, 2, 2, "#D9A875").outline(INK).rect(1, 3, 1, 2, INK).rect(5, 3, 10, 1, "#FFD98A"); }],
  tempura: [20, 12, (g) => { g.ellipse(7, 6, 4, 2.6, GOLD).ellipse(13, 5, 4, 2.6, DARK_GOLD).rect(16, 2, 2, 3, CORAL).rect(2, 8, 16, 2, WHITE).rect(4, 10, 12, 1, WHITE).outline(INK).rect(5, 5, 2, 1, "#FFD98A").rect(11, 4, 2, 1, "#FFD98A"); }],
  guitar: [14, 27, (g) => { g.rect(6, 1, 2, 13, DARK_WOOD).rect(5, 1, 4, 3, DARK_WOOD).ellipse(7, 15, 4, 4, CORAL).ellipse(7, 21, 5.5, 5, CORAL).outline(INK).ellipse(7, 18, 1.8, 1.8, COCOA).rect(5, 22, 4, 1, DARK_WOOD).rect(7, 4, 1, 18, CREAM); }],
  glass: [10, 14, (g) => { g.rect(2, 2, 6, 11, LIGHT_BLUE).outline(INK).rect(2, 2, 6, 3, WHITE).rect(3, 5, 1, 6, WHITE); }],
  gorilla: [20, 20, (g) => { g.ellipse(10, 6, 5, 5, COCOA).ellipse(10, 13, 8, 5.5, COCOA).rect(2, 13, 3, 6, COCOA).rect(15, 13, 3, 6, COCOA).outline(INK).ellipse(10, 7, 3.4, 3, "#D9A875").rect(8, 5, 1, 2, INK).rect(11, 5, 1, 2, INK).rect(9, 8, 2, 1, INK).ellipse(10, 14, 3.4, 2.6, STONE); }],
  radio: [22, 16, (g) => { g.rect(4, 1, 1, 5, STONE).rect(2, 5, 18, 10, CORAL).outline(INK).ellipse(7, 10, 3, 3, COCOA).rect(12, 7, 6, 3, CREAM).rect(13, 12, 2, 2, WHITE).rect(16, 12, 2, 2, GOLD); }],
  jelly: [16, 12, (g) => { g.rect(4, 2, 8, 7, WISTERIA).rect(3, 5, 10, 4, WISTERIA).rect(1, 9, 14, 2, WHITE).outline(INK).rect(5, 3, 2, 2, LILAC).rect(9, 6, 2, 1, LILAC); }],
  cheese: [18, 12, (g) => { for (let j = 0; j < 5; j++) g.rect(13 - j * 3, 1 + j, 3 + j * 3, 1, "#FFD98A"); g.rect(1, 6, 16, 5, GOLD).outline(INK).rect(4, 7, 2, 2, DARK_GOLD).rect(10, 8, 2, 2, DARK_GOLD).rect(13, 6, 1, 1, DARK_GOLD); }],
  door: [16, 27, (g) => { g.rect(1, 1, 14, 25, DARK_WOOD).rect(3, 3, 10, 23, WOOD).outline(INK).rect(4, 5, 8, 7, DARK_WOOD).rect(4, 15, 8, 8, DARK_WOOD).rect(11, 13, 1, 2, GOLD); }],
  salad: [18, 13, (g) => { g.ellipse(9, 7, 7.5, 4.5, WHITE).rect(1, 2, 16, 4, "#FFD98A").rect(3, 2, 3, 2, RED).rect(8, 1, 3, 3, CORAL).rect(12, 2, 3, 2, WHITE).outline(INK).rect(2, 6, 14, 1, LILAC); }],
  banana: [20, 12, (g) => {
    g.art(1, 1, ["................n.", "...............gg.", "gg............ggg.", "ggg..........gggg.", ".ggggg....gggggg..", "..ggggggggggggg...", "....ggggggggg....."], { g: GOLD, n: DARK_WOOD });
    g.outline(INK).rect(6, 7, 8, 1, "#FFD98A");
  }],
  ball: [13, 13, (g) => { g.ellipse(6.5, 6.5, 5.4, 5.4, CORAL).outline(INK).rect(1, 6, 11, 1, WHITE).rect(6, 1, 1, 11, WHITE).rect(3, 3, 2, 2, LIGHT_CORAL); }],
  tv: [22, 17, (g) => { g.rect(1, 1, 20, 13, COCOA).rect(3, 3, 16, 9, LIGHT_BLUE).rect(9, 14, 4, 1, COCOA).rect(5, 15, 12, 1, COCOA).outline(INK).rect(4, 4, 4, 1, WHITE).ellipse(14, 8, 2.4, 2.4, GOLD); }],
  piano: [26, 22, (g) => { g.rect(1, 1, 24, 13, COCOA).rect(1, 14, 24, 4, WHITE).rect(2, 18, 3, 3, COCOA).rect(21, 18, 3, 3, COCOA).outline(INK).rect(4, 4, 18, 5, DARK_WOOD).rect(11, 3, 4, 5, CREAM); for (let x = 4; x < 24; x += 3) g.rect(x, 14, 1, 2, INK); }],
  four: count(4), five: count(5), six: count(6), eight: count(8), nine: count(9), ten: count(10),
  friends: [20, 15, (g) => { frame(g, 20, 15, CREAM).ellipse(7, 6, 2.4, 2.4, CORAL).ellipse(13, 6, 2.4, 2.4, DARK_WISTERIA).rect(4, 9, 6, 4, CORAL).rect(10, 9, 6, 4, DARK_WISTERIA).rect(8, 10, 4, 1, GOLD); }],
  calendar: [18, 15, (g) => { frame(g, 18, 15, WHITE).rect(2, 2, 14, 3, CORAL); for (const x of [4, 8, 12]) for (const y of [7, 10]) g.rect(x, y, 2, 2, x === 12 && y === 10 ? GOLD : STONE); }],
  half: [18, 15, (g) => { frame(g, 18, 15, CREAM).ellipse(9, 7.5, 5.5, 5.5, GOLD).rect(9, 2, 6, 11, CREAM).rect(9, 2, 1, 11, INK); }],
  right: way("right"), left: way("left"), behind: way("behind"),
  up: arrow("up"), down: arrow("down"), inside: arrow("inside"),
} satisfies Record<string, [number, number, (g: PixelGrid) => void]>;

/** Things the town has drawn already. */
const BORROWED = {
  borrowGlasses: () => goodArt("glasses"),
  borrowApple: () => goodArt("apple"),
  borrowDaruma: () => goodArt("daruma"),
  borrowHat: () => goodArt("hat"),
  borrowBread: () => goodArt("melonBread"),
  borrowMap: () => fixtureArt("map"),
  borrowPhone: () => fixtureArt("phone"),
  borrowBag: () => fixtureArt("schoolbag"),
  borrowNewspaper: () => fixtureArt("newspaper"),
  borrowPenguin: () => fixtureArt("penguin"),
  borrowClock: (): Picture => thingArt("clock", true),
  borrowGlobe: () => fixtureArt("map"),
  borrowBlackboard: () => fixtureArt("blackboard"),
} satisfies Record<string, () => Picture>;

export type ThingArt = keyof typeof THINGS | keyof typeof BORROWED;

/** One thing in a room. Before its word is known it is only a pale shape. */
export function thingArt(id: ThingArt, known: boolean): Picture {
  const full = id in BORROWED ? BORROWED[id as keyof typeof BORROWED]() : picture(`thing-${id}`, ...(THINGS[id as keyof typeof THINGS] as [number, number, (g: PixelGrid) => void]));
  if (known) return full;
  const shape = (edge: boolean) => full.layers.filter(({ fill }) => (fill === INK) === edge).map(({ d }) => d).join("");
  return { ...full, layers: [{ fill: "var(--street-unbuilt)", d: shape(false) }, { fill: "var(--street-unbuilt-edge)", d: shape(true) }] };
}

/** An open book on its stand: the house's story. */
export const storyStand = () =>
  picture("story-stand", 18, 20, (g) => {
    g.rect(1, 2, 7, 7, WHITE).rect(10, 2, 7, 7, WHITE).rect(8, 3, 2, 7, CORAL).rect(8, 10, 2, 8, DARK_WOOD).rect(4, 17, 10, 2, DARK_WOOD).outline(INK);
    for (const y of [4, 6]) g.rect(3, y, 4, 1, WISTERIA).rect(11, y, 4, 1, WISTERIA);
  });

export const roomTable = () =>
  picture("room-table", 22, 9, (g) => { g.rect(1, 1, 20, 2, WOOD).rect(3, 3, 2, 6, DARK_WOOD).rect(17, 3, 2, 6, DARK_WOOD).outline(INK).rect(5, 3, 12, 1, DARK_WOOD); });

export const roomDoor = () =>
  picture("room-door", 17, 26, (g) => { g.rect(0, 0, 17, 26, INK).rect(1, 1, 15, 25, DARK_WOOD).rect(3, 3, 11, 23, CREAM).rect(8, 3, 1, 23, DARK_WOOD).rect(3, 10, 11, 1, DARK_WOOD).rect(3, 17, 11, 1, DARK_WOOD).rect(10, 14, 1, 2, INK); });

export const crate = () =>
  picture("crate", 10, 9, (g) => { g.rect(0, 0, 10, 9, INK).rect(1, 1, 8, 7, WOOD).rect(1, 4, 8, 1, DARK_WOOD).rect(2, 1, 1, 7, DARK_WOOD).rect(7, 1, 1, 7, DARK_WOOD); });

/** The games stall at the end of the street. */
export const gamesStall = () =>
  picture("games-stall", 30, 30, (g) => {
    g.rect(3, 8, 2, 21, DARK_WOOD).rect(25, 8, 2, 21, DARK_WOOD).rect(3, 19, 24, 10, WOOD);
    for (let i = 0; i < 28; i++) g.rect(1 + i, 2, 1, 7 + (i % 4 < 2 ? 1 : 0), Math.floor(i / 4) % 2 ? WHITE : CORAL);
    g.outline(INK).rect(5, 10, 20, 9, COCOA).rect(5, 21, 20, 1, DARK_WOOD).rect(5, 25, 20, 1, DARK_WOOD);
    g.rect(7, 13, 5, 6, WISTERIA).rect(8, 14, 3, 3, WHITE).ellipse(16, 16, 2.6, 2.6, GOLD).rect(20, 14, 4, 5, DEEP_PINK).rect(21, 15, 2, 2, WHITE);
  });

/** Every letter of the street, on a board by the station. */
export const letterBoard = () =>
  picture("letter-board", 30, 27, (g) => {
    g.rect(4, 8, 2, 18, DARK_WOOD).rect(24, 8, 2, 18, DARK_WOOD).rect(2, 4, 26, 15, WOOD).rect(1, 2, 28, 3, CORAL).outline(INK).rect(4, 6, 22, 11, CREAM);
    for (let i = 0; i < 18; i++) g.rect(5 + (i % 6) * 4 - Math.floor((i % 6) / 2), 7 + Math.floor(i / 6) * 3, 2, 2, [WISTERIA, CORAL, DARK_WISTERIA, GOLD, DEEP_PINK][(i * 3) % 5]);
  });
