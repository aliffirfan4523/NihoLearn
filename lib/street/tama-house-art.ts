import type { FurnitureId } from "@/lib/street/tama-house";
import type { PixelGrid } from "@/lib/street/pixels";
import { thingArt } from "@/lib/street/room-art";
import { picture, type Picture } from "@/lib/street/scenery";

/** Tama's house from outside, and the furniture in it. Same pixels as the rest of the town, and no green. */

const INK = "#2A1C18";
const COCOA = "#4B2A20";
const WOOD = "#C08A5A";
const LIGHT_WOOD = "#D9A875";
const DARK_WOOD = "#7A4B3A";
const WHITE = "#FFFFFF";
const CREAM = "#FFF3DC";
const CORAL = "#FF7F5C";
const DARK_CORAL = "#D9553A";
const LIGHT_CORAL = "#FFA98E";
const GOLD = "#FFB938";
const LIGHT_GOLD = "#FFD98A";
const DARK_GOLD = "#C97F1E";
const WISTERIA = "#A98BEB";
const DARK_WISTERIA = "#7657B8";
const LILAC = "#DCCEFC";
const PINK = "#FFC2CF";
const DEEP_PINK = "#F291A8";
const STONE = "#B8ADB0";
const DARK_STONE = "#857A80";
const RED = "#D63A4F";
const BLUE = "#4F7BD9";
const LIGHT_BLUE = "#9DB9F2";

type Drawing = [width: number, height: number, draw: (g: PixelGrid) => void];

const DRAWINGS: Record<Exclude<FurnitureId, keyof typeof SHARED>, Drawing> = {
  maple: [18, 20, (g) => {
    g.rect(8, 8, 2, 7, DARK_WOOD).rect(6, 9, 3, 1, DARK_WOOD).ellipse(5, 7, 4, 3, CORAL).ellipse(12.5, 6, 4, 3.4, CORAL).ellipse(9, 4, 4.4, 3, CORAL).rect(4, 14, 10, 4, BLUE).rect(5, 18, 2, 1, BLUE).rect(11, 18, 2, 1, BLUE);
    g.outline(INK).rect(4, 15, 10, 1, WHITE);
    for (const [x, y] of [[3, 6], [8, 2], [13, 4], [10, 5]]) g.rect(x, y, 2, 1, GOLD);
    for (const [x, y] of [[5, 8], [12, 8], [9, 4]]) g.rect(x, y, 2, 1, DARK_CORAL);
  }],
  carp: [13, 26, (g) => {
    g.rect(1, 2, 11, 21, WISTERIA).rect(3, 5, 7, 15, CREAM).rect(0, 1, 13, 1, DARK_WOOD).rect(0, 23, 13, 1, DARK_WOOD).rect(6, 0, 1, 1, DARK_WOOD);
    g.ellipse(6.5, 10.5, 2, 4, CORAL).rect(6, 14, 1, 2, CORAL).rect(5, 16, 1, 2, CORAL).rect(7, 16, 1, 2, CORAL).rect(4, 10, 1, 1, LIGHT_CORAL).rect(8, 10, 1, 1, LIGHT_CORAL).rect(6, 10, 1, 2, WHITE).rect(5, 8, 1, 1, INK).rect(7, 8, 1, 1, INK);
    g.outline(INK);
  }],
  chair: [15, 20, (g) => {
    g.rect(2, 1, 2, 18, DARK_WOOD).rect(2, 10, 11, 2, WOOD).rect(11, 12, 2, 7, DARK_WOOD).rect(4, 3, 1, 6, WOOD).rect(4, 9, 9, 1, CORAL);
    g.outline(INK).rect(2, 3, 2, 1, WOOD).rect(2, 6, 2, 1, WOOD).rect(4, 15, 7, 1, DARK_WOOD);
  }],
  kokeshi: [9, 16, (g) => {
    g.ellipse(4.5, 4.5, 3.5, 3.5, LIGHT_GOLD).rect(2, 8, 5, 7, LIGHT_GOLD).outline(INK);
    g.rect(2, 1, 5, 2, INK).rect(1, 3, 1, 2, INK).rect(7, 3, 1, 2, INK).rect(3, 5, 1, 1, INK).rect(5, 5, 1, 1, INK).rect(4, 6, 1, 1, RED).rect(2, 9, 5, 1, RED).rect(3, 11, 1, 1, RED).rect(5, 11, 1, 1, RED).rect(4, 12, 1, 1, DARK_GOLD).rect(2, 14, 5, 1, RED);
  }],
  umbrella: [22, 20, (g) => {
    g.ellipse(11, 11, 10, 9.6, RED).rect(10, 0, 2, 2, DARK_WOOD);
    for (let j = 11; j < 20; j++) for (let i = 0; i < 22; i++) g.cells[j][i] = null;
    g.rect(10, 11, 2, 7, WOOD).rect(11, 17, 5, 2, DARK_WOOD).rect(14, 15, 2, 2, DARK_WOOD).outline(INK);
    g.rect(4, 6, 14, 1, CREAM).rect(3, 7, 16, 1, CREAM);
    for (const x of [6, 10, 15]) g.rect(x, 3, 1, 8, "#A02236");
  }],
  desk: [28, 13, (g) => {
    g.rect(1, 1, 26, 2, LIGHT_WOOD).rect(3, 3, 22, 3, WOOD).rect(3, 6, 2, 6, DARK_WOOD).rect(23, 6, 2, 6, DARK_WOOD).outline(INK).rect(3, 3, 22, 1, DARK_WOOD).rect(13, 4, 2, 1, GOLD);
  }],
  kotatsu: [34, 12, (g) => {
    g.rect(3, 1, 28, 2, WOOD);
    for (let j = 0; j < 8; j++) g.rect(4 - Math.floor(j / 2.4), 3 + j, 26 + Math.floor(j / 2.4) * 2, 1, CORAL);
    g.outline(INK).rect(4, 3, 26, 1, DARK_CORAL);
    for (let x = 5; x < 29; x += 6) g.rect(x, 5, 2, 2, GOLD).rect(x + 3, 8, 2, 2, CREAM);
  }],
  drum: [20, 20, (g) => {
    g.ellipse(10, 9, 7.6, 7.6, RED).ellipse(10, 9, 5.6, 5.6, CREAM).rect(3, 15, 3, 4, DARK_WOOD).rect(14, 15, 3, 4, DARK_WOOD).rect(3, 17, 14, 1, DARK_WOOD).outline(INK);
    g.rect(9, 6, 2, 2, INK).rect(7, 9, 2, 2, INK).rect(11, 9, 2, 2, INK);
    for (const [x, y] of [[9, 2], [4, 5], [14, 5], [3, 10], [15, 10], [6, 14], [12, 14]]) g.rect(x, y, 1, 1, GOLD);
  }],
  shelf: [26, 19, (g) => {
    g.rect(1, 1, 24, 2, LIGHT_WOOD).rect(1, 3, 2, 15, WOOD).rect(23, 3, 2, 15, WOOD).rect(3, 3, 20, 14, COCOA).rect(3, 9, 20, 1, WOOD).rect(1, 16, 24, 2, WOOD).outline(INK);
    [CORAL, WISTERIA, GOLD, WHITE].forEach((c, i) => g.rect(4 + i * 2, 4 + (i % 2), 2, 5 - (i % 2), c));
    g.ellipse(18, 7, 2.6, 2, BLUE).rect(17, 6, 1, 1, WHITE).rect(5, 12, 6, 4, WISTERIA).rect(7, 13, 2, 1, WHITE).rect(14, 13, 7, 3, LIGHT_CORAL).rect(14, 13, 7, 1, WHITE);
  }],
  star: [16, 26, (g) => {
    g.rect(7, 0, 1, 11, DARK_WOOD);
    g.art(2, 9, ["......g.....", ".....ggg....", ".....ggg....", "ggggggggggg.", ".ggggggggg..", "..ggggggg...", "..ggggggg...", ".gggg.gggg..", ".gg.....gg.."], { g: GOLD });
    g.outline(INK).rect(7, 0, 1, 9, DARK_WOOD).rect(7, 12, 2, 3, LIGHT_GOLD).rect(5, 13, 3, 1, LIGHT_GOLD).rect(7, 18, 1, 5, CORAL).rect(6, 23, 3, 2, CORAL);
  }],
  tatami: [56, 3, (g) => {
    g.rect(0, 0, 56, 3, INK).rect(1, 1, 54, 2, LIGHT_GOLD);
    for (const x of [1, 18, 36, 53]) g.rect(x, 1, 2, 2, DARK_WISTERIA);
    for (let x = 4; x < 53; x += 3) if (![18, 19, 36, 37].includes(x)) g.rect(x, 2, 1, 1, DARK_GOLD);
  }],
  luckyCat: [14, 17, (g) => {
    g.rect(4, 3, 7, 6, WHITE).rect(4, 1, 2, 2, WHITE).rect(9, 1, 2, 2, WHITE).ellipse(7.5, 12, 4.6, 4.2, WHITE).rect(1, 3, 2, 6, WHITE).rect(2, 8, 2, 2, WHITE).outline(INK);
    g.rect(4, 2, 1, 1, CORAL).rect(10, 2, 1, 1, CORAL).rect(5, 5, 1, 1, INK).rect(9, 5, 1, 1, INK).rect(7, 6, 1, 1, DEEP_PINK).rect(4, 9, 7, 1, RED).rect(7, 9, 1, 1, GOLD).rect(6, 11, 4, 4, GOLD).rect(7, 12, 1, 2, DARK_GOLD).rect(1, 4, 2, 1, PINK);
  }],
  slidingDoor: [28, 34, (g) => {
    g.rect(0, 0, 28, 34, INK).rect(1, 1, 26, 33, WOOD).rect(2, 2, 11, 31, CREAM).rect(15, 2, 11, 31, CREAM);
    g.ellipse(8, 25, 5, 3.6, LILAC).ellipse(20, 27, 5, 3.4, LILAC).rect(2, 28, 11, 5, LILAC).rect(15, 28, 11, 5, LILAC).ellipse(20, 9, 3.4, 3.4, LIGHT_GOLD);
    g.rect(4, 8, 4, 1, WISTERIA).rect(6, 7, 1, 1, WISTERIA).rect(8, 12, 4, 1, WISTERIA).rect(10, 11, 1, 1, WISTERIA).rect(11, 17, 1, 3, INK).rect(16, 17, 1, 3, INK);
  }],
  teacup: [10, 12, (g) => { g.rect(2, 4, 6, 7, BLUE).outline(INK).rect(2, 4, 6, 1, LIGHT_GOLD).rect(2, 7, 6, 1, WHITE).rect(3, 9, 1, 1, WHITE).rect(6, 9, 1, 1, WHITE).rect(3, 0, 1, 2, WHITE).rect(6, 1, 1, 2, WHITE); }],
  pillow: [18, 9, (g) => { g.ellipse(9, 4.5, 7.6, 3.4, LILAC).rect(2, 3, 14, 3, LILAC).outline(INK).rect(5, 2, 1, 5, WISTERIA).rect(9, 2, 1, 5, WISTERIA).rect(12, 2, 1, 5, WISTERIA).rect(3, 3, 1, 1, WHITE); }],
  lamp: [14, 24, (g) => {
    g.rect(2, 3, 10, 16, LIGHT_GOLD).rect(1, 1, 12, 2, DARK_WOOD).rect(1, 19, 12, 2, DARK_WOOD).rect(2, 21, 2, 2, DARK_WOOD).rect(10, 21, 2, 2, DARK_WOOD).outline(INK);
    g.ellipse(7, 12, 3.4, 4.4, CREAM).ellipse(7, 13, 1.6, 2.4, WHITE).rect(2, 7, 10, 1, WOOD).rect(2, 15, 10, 1, WOOD).rect(6, 3, 1, 4, WOOD);
  }],
  ball: [12, 12, (g) => { g.ellipse(6, 6, 4.8, 4.8, CORAL).outline(INK).rect(5, 1, 2, 10, GOLD).rect(1, 5, 10, 2, GOLD).rect(5, 5, 2, 2, WHITE).rect(3, 3, 1, 1, WHITE).rect(8, 3, 1, 1, WHITE).rect(3, 8, 1, 1, WHITE).rect(8, 8, 1, 1, WHITE); }],
  futon: [40, 9, (g) => {
    g.rect(1, 5, 38, 3, WHITE).rect(3, 2, 8, 3, LILAC).ellipse(25, 5.6, 13.6, 3.4, WISTERIA).rect(13, 5, 26, 2, WISTERIA).outline(INK);
    g.rect(12, 4, 3, 3, WHITE);
    for (const x of [18, 24, 30, 35]) g.rect(x, 4, 2, 2, PINK);
    g.rect(1, 7, 38, 1, STONE).rect(0, 8, 40, 1, INK);
  }],
  curtain: [30, 19, (g) => {
    g.rect(0, 1, 30, 1, DARK_WOOD);
    for (const x of [2, 9, 16, 23]) g.rect(x, 2, 6, 15, BLUE);
    g.outline(INK);
    for (const x of [2, 9, 16, 23]) g.rect(x, 2, 6, 2, "#3A5CA8");
    g.ellipse(15, 9.5, 5, 4.6, WHITE).rect(15, 2, 1, 16, INK).rect(12, 9, 2, 2, BLUE).rect(17, 9, 2, 2, BLUE).rect(11, 6, 1, 1, BLUE).rect(18, 6, 1, 1, BLUE);
  }],
  kettle: [16, 14, (g) => { g.ellipse(7.5, 9, 5.4, 4, DARK_STONE).rect(12, 6, 3, 2, DARK_STONE).rect(3, 1, 9, 1, WOOD).rect(3, 2, 1, 4, DARK_STONE).rect(11, 2, 1, 4, DARK_STONE).rect(6, 4, 3, 2, DARK_STONE).outline(INK).rect(4, 8, 2, 2, STONE).rect(7, 4, 1, 1, GOLD).rect(4, 12, 7, 1, INK); }],
};

/** Drawn already for the houses on the street. */
const SHARED = { picture: "picture", chrysanthemum: "chrysanthemum", clock: "clock", flower: "flower", box: "box", mountain: "mountain", blossom: "blossom", books: "books", garden: "garden" } as const;

/** One piece of furniture. Before its word can be written it is only a pale shape. */
export function furnitureArt(id: FurnitureId, known = true): Picture {
  if (id in SHARED) return thingArt(SHARED[id as keyof typeof SHARED], known);
  const full = picture(`furniture-${id}`, ...DRAWINGS[id as keyof typeof DRAWINGS]);
  if (known) return full;
  const shape = (edge: boolean) => full.layers.filter(({ fill }) => (fill === INK) === edge).map(({ d }) => d).join("");
  return { ...full, layers: [{ fill: "var(--street-unbuilt)", d: shape(false) }, { fill: "var(--street-unbuilt-edge)", d: shape(true) }] };
}

/** A small house with ears. */
export const tamaHouse = () =>
  picture("tama-house", 30, 31, (g) => {
    for (let j = 0; j < 5; j++) g.rect(5 - Math.floor(j / 2), 1 + j, 2 + j, 1, CORAL).rect(23 - Math.ceil(j / 2), 1 + j, 2 + j, 1, COCOA);
    for (let j = 0; j < 7; j++) g.rect(6 - Math.floor(j * 0.8), 6 + j, 18 + Math.floor(j * 0.8) * 2, 1, j % 2 ? WHITE : CREAM);
    g.rect(4, 13, 22, 17, WHITE).outline(INK).rect(4, 6, 6, 3, CORAL).rect(20, 6, 6, 3, COCOA).rect(6, 4, 1, 2, PINK).rect(23, 4, 1, 2, PINK);
    // The board with her name, the door and a round window.
    g.rect(8, 12, 14, 6, INK).rect(9, 13, 12, 4, GOLD).rect(6, 20, 8, 10, INK).rect(7, 21, 6, 9, DARK_WOOD).rect(11, 25, 1, 1, GOLD);
    g.ellipse(20, 24, 3.6, 3.6, INK).ellipse(20, 24, 2.6, 2.6, LIGHT_BLUE).rect(19, 21, 1, 6, DARK_WOOD).rect(17, 24, 6, 1, DARK_WOOD).rect(4, 28, 2, 2, STONE).rect(14, 29, 12, 1, STONE);
  });

/** The box where furniture waits until it has a place. */
export const furnitureBox = () =>
  picture("furniture-box", 22, 17, (g) => {
    g.rect(2, 6, 18, 10, LIGHT_WOOD).rect(0, 4, 5, 3, WOOD).rect(17, 4, 5, 3, WOOD).rect(6, 1, 4, 5, WISTERIA).rect(12, 2, 4, 4, GOLD).outline(INK);
    g.rect(2, 6, 18, 1, DARK_WOOD).rect(7, 9, 8, 5, CREAM);
    // A paw print.
    g.rect(10, 11, 2, 2, CORAL).rect(9, 10, 1, 1, CORAL).rect(12, 10, 1, 1, CORAL).rect(10, 9, 2, 1, CORAL);
  });
