import type { GoodId } from "@/lib/street/goods";
import type { PixelGrid } from "@/lib/street/pixels";
import type { Fixture, PlaceId, SightArt } from "@/lib/street/town";

/** The buildings and things of the longer town and of the seaside. town-art.ts turns them into pictures. No green. */

const INK = "#2A1C18";
const COCOA = "#4B2A20";
const WOOD = "#C08A5A";
const DARK_WOOD = "#7A4B3A";
const LIGHT_WOOD = "#D9A875";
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
const DARK_STONE = "#857A80";
const RED = "#D63A4F";
const DARK_RED = "#A02236";
const BLUE = "#4F7BD9";
const LIGHT_BLUE = "#9DB9F2";
const GLASS = "#E6DDF8";
const WATER = "#CDEBFA";
const SAND = "#F3D49A";

/** The board a building's name is painted on. */
export interface SignBoard { x: number; y: number; width: number; height: number; ink: string }
export type Drawing = [width: number, height: number, draw: (g: PixelGrid) => void];
export type BuildingDrawing = [width: number, height: number, sign: SignBoard, draw: (g: PixelGrid) => void];

export const slidingDoors = (g: PixelGrid, x: number, y: number, h: number) =>
  g.rect(x, y, 10, h, INK).rect(x + 1, y + 1, 4, h - 1, GLASS).rect(x + 5, y + 1, 4, h - 1, GLASS).rect(x + 1, y + 1, 1, h - 2, WHITE).rect(x + 5, y + 1, 1, h - 2, WHITE).rect(x + 4, y + 1, 1, h - 1, STONE);

export const windowPane = (g: PixelGrid, x: number, y: number, w: number, h: number, frame = DARK_WOOD) =>
  g.rect(x, y, w, h, frame).rect(x + 1, y + 1, w - 2, h - 2, GLASS).rect(x + 1, y + 1, 1, h - 2, WHITE);

/** A roof of tiles that grows wider on its way down, with its corners turned up. */
function tiles(g: PixelGrid, middle: number, top: number, half: number, rows: number, colour: string, dark: string) {
  for (let j = 0; j < rows; j++) g.rect(middle - half + rows - 1 - j, top + j, (half - rows + 1 + j) * 2, 1, j % 2 ? dark : colour);
  g.rect(middle - half - 1, top + rows - 2, 2, 1, colour).rect(middle + half - 1, top + rows - 2, 2, 1, colour);
}

type NewPlaceId = Exclude<PlaceId, "clothes" | "konbini" | "school" | "supermarket" | "police" | "ramen">;
export const MORE_BUILDINGS: Record<NewPlaceId, BuildingDrawing> = {
  library: [50, 30, { x: 14, y: 7, width: 22, height: 5, ink: INK }, (g) => {
    g.rect(3, 5, 44, 24, "#C9765A").rect(1, 3, 48, 3, CREAM).rect(16, 1, 18, 2, CREAM).outline(INK);
    for (let y = 8; y < 28; y += 4) for (let x = 4; x < 46; x += 6) g.rect(x + (y % 8 ? 3 : 0), y, 2, 1, "#B0593F");
    g.rect(13, 6, 24, 7, INK).rect(14, 7, 22, 5, WHITE);
    for (const x of [5, 38]) { windowPane(g, x, 14, 8, 11, CREAM); for (let i = 0; i < 6; i++) g.rect(x + 1 + i, 20 - (i % 3), 1, 4 + (i % 3), [CORAL, WISTERIA, GOLD, BLUE, DEEP_PINK, WHITE][i]); }
    for (const x of [16, 31]) g.rect(x, 14, 3, 15, CREAM).rect(x + 2, 14, 1, 15, LIGHT_WOOD);
    slidingDoors(g, 20, 16, 13);
  }],
  post: [36, 28, { x: 3, y: 6, width: 24, height: 5, ink: WHITE }, (g) => {
    g.rect(2, 4, 32, 23, WHITE).rect(1, 3, 34, 10, RED).rect(1, 12, 34, 1, DARK_RED).outline(INK);
    // The mark of the Japanese post.
    g.rect(28, 5, 6, 6, WHITE).rect(29, 6, 4, 1, RED).rect(29, 8, 4, 1, RED).rect(30, 8, 2, 3, RED);
    windowPane(g, 4, 15, 9, 8, STONE); g.rect(5, 19, 4, 2, CREAM).rect(9, 17, 3, 3, LIGHT_CORAL).rect(4, 24, 9, 1, STONE);
    slidingDoors(g, 15, 15, 12);
    g.rect(27, 16, 6, 8, RED).rect(27, 15, 6, 1, DARK_RED).rect(28, 18, 4, 1, INK).rect(28, 20, 4, 2, WHITE).rect(29, 24, 2, 3, DARK_RED);
  }],
  hospital: [52, 38, { x: 14, y: 14, width: 24, height: 5, ink: DARK_WISTERIA }, (g) => {
    g.rect(2, 9, 48, 28, WHITE).rect(1, 8, 50, 2, LILAC).rect(18, 2, 16, 8, WHITE).rect(17, 1, 18, 2, LILAC).outline(INK);
    // Not red on white: that sign belongs to the Red Cross.
    g.rect(25, 3, 2, 6, WISTERIA).rect(23, 5, 6, 2, WISTERIA).rect(13, 13, 26, 7, INK).rect(14, 14, 24, 5, CREAM);
    for (const x of [4, 40]) for (const y of [12, 21, 29]) windowPane(g, x, y, 8, 6, STONE);
    g.rect(14, 22, 24, 2, WISTERIA).rect(15, 24, 1, 13, STONE).rect(36, 24, 1, 13, STONE);
    slidingDoors(g, 16, 25, 12); slidingDoors(g, 26, 25, 12);
  }],
  bakery: [30, 28, { x: 7, y: 6, width: 16, height: 5, ink: DARK_WOOD }, (g) => {
    g.rect(3, 4, 24, 23, "#FFE6C4").rect(1, 2, 28, 3, DARK_WOOD).rect(20, 0, 4, 2, DARK_CORAL).outline(INK).rect(6, 5, 18, 7, INK).rect(7, 6, 16, 5, CREAM);
    for (let i = 2; i < 28; i++) g.rect(i, 13, 1, 3 + (Math.floor(i / 3) % 2), Math.floor(i / 3) % 2 ? WHITE : GOLD);
    windowPane(g, 4, 18, 12, 8);
    for (const [x, y] of [[6, 20], [10, 20], [6, 23], [10, 23]]) g.rect(x, y, 3, 1, LIGHT_WOOD).rect(x, y + 1, 3, 1, DARK_GOLD);
    g.rect(18, 18, 8, 9, DARK_WOOD).rect(19, 19, 6, 5, GLASS).rect(19, 19, 1, 5, WHITE).rect(24, 24, 1, 1, GOLD);
  }],
  aquarium: [52, 34, { x: 12, y: 9, width: 28, height: 5, ink: WHITE }, (g) => {
    // The roof goes up and down like a wave.
    for (let i = 1; i < 51; i++) { const top = 5 - Math.round(Math.sin((i / 50) * Math.PI * 3) * 2.4); g.rect(i, top, 1, 33 - top, LIGHT_BLUE).rect(i, top, 1, 2, BLUE); }
    g.outline(INK).rect(11, 8, 30, 7, INK).rect(12, 9, 28, 5, BLUE);
    for (const x of [4, 36]) {
      g.rect(x, 17, 12, 12, INK).rect(x + 1, 18, 10, 10, WATER).rect(x + 1, 27, 10, 1, SAND);
      g.rect(x + 3, 20, 3, 2, CORAL).rect(x + 2, 20, 1, 1, CORAL).rect(x + 5, 20, 1, 1, INK).rect(x + 6, 24, 3, 2, GOLD).rect(x + 9, 24, 1, 1, GOLD).rect(x + 6, 24, 1, 1, INK);
    }
    slidingDoors(g, 16, 21, 12); slidingDoors(g, 26, 21, 12);
    g.rect(17, 17, 18, 3, WHITE).rect(19, 18, 2, 1, INK).rect(24, 18, 4, 1, INK).rect(31, 18, 2, 1, INK);
  }],
  souvenir: [32, 28, { x: 6, y: 8, width: 20, height: 5, ink: INK }, (g) => {
    g.rect(3, 7, 26, 20, LIGHT_WOOD); tiles(g, 16, 1, 15, 5, DARK_WISTERIA, "#5B4A8C");
    g.outline(INK).rect(5, 7, 22, 7, INK).rect(6, 8, 20, 5, CREAM);
    for (const [x, c] of [[1, CORAL], [28, CORAL]] as const) g.rect(x, 9, 3, 5, c).rect(x, 8, 3, 1, INK).rect(x, 14, 3, 1, INK);
    // Open to the street, with its things on steps.
    g.rect(5, 15, 22, 12, COCOA).rect(5, 19, 13, 1, WOOD).rect(5, 23, 13, 1, WOOD).rect(4, 26, 14, 1, WOOD);
    [RED, GOLD, WHITE, RED].forEach((c, i) => g.rect(6 + i * 3, 17, 2, 2, c)); [WHITE, WISTERIA, RED, GOLD].forEach((c, i) => g.rect(6 + i * 3, 21, 2, 2, c)); [GOLD, PINK, WHITE, WISTERIA].forEach((c, i) => g.rect(6 + i * 3, 24, 2, 2, c));
    for (const x of [19, 23]) g.rect(x, 15, 3, 5, x === 19 ? BLUE : DARK_WISTERIA).rect(x + 1, 17, 1, 1, WHITE);
  }],
  shrine: [46, 34, { x: 14, y: 12, width: 18, height: 5, ink: WHITE }, (g) => {
    // Crossed beams over the ridge.
    for (let i = 0; i < 4; i++) g.rect(9 + i, 3 - i, 2, 1, GOLD).rect(14 - i, 3 - i, 2, 1, GOLD).rect(30 + i, 3 - i, 2, 1, GOLD).rect(35 - i, 3 - i, 2, 1, GOLD);
    tiles(g, 23, 4, 22, 8, DARK_STONE, "#6D6269");
    g.rect(5, 11, 36, 17, CREAM).rect(3, 27, 40, 2, WOOD).rect(1, 29, 44, 4, STONE).outline(INK);
    for (const x of [6, 12, 32, 38]) g.rect(x, 12, 2, 15, RED);
    g.rect(13, 11, 20, 7, INK).rect(14, 12, 18, 5, DARK_RED).rect(14, 19, 18, 8, COCOA);
    for (let i = 0; i < 4; i++) g.rect(15 + i * 5, 19, 1, 8, WOOD);
    // The straw rope with its paper, the bell rope and the box for coins.
    g.rect(13, 18, 20, 1, SAND); for (const x of [15, 20, 25, 30]) g.rect(x, 19, 1, 2, WHITE).rect(x + 1, 20, 1, 2, WHITE);
    g.rect(22, 18, 2, 7, RED).rect(22, 20, 2, 1, WHITE).rect(22, 22, 2, 1, WHITE).rect(18, 25, 10, 3, DARK_WOOD).rect(18, 25, 10, 1, WOOD);
    g.rect(17, 29, 12, 2, WHITE).rect(16, 31, 14, 2, STONE).rect(16, 31, 14, 1, WHITE);
  }],
  onsen: [48, 32, { x: 14, y: 14, width: 20, height: 5, ink: WHITE }, (g) => {
    tiles(g, 24, 3, 13, 5, DARK_STONE, "#6D6269"); g.rect(14, 8, 20, 3, CREAM); tiles(g, 24, 10, 23, 5, DARK_STONE, "#6D6269");
    g.rect(4, 14, 40, 17, CREAM).outline(INK).rect(13, 13, 22, 7, INK).rect(14, 14, 20, 5, BLUE);
    // The mark for a hot spring: three curls of steam over a bath.
    g.rect(20, 7, 8, 4, WHITE).rect(20, 9, 1, 2, RED).rect(27, 9, 1, 2, RED).rect(21, 10, 6, 1, RED); for (const x of [22, 24, 26]) g.rect(x, 7, 1, 2, RED);
    for (const x of [5, 37]) { g.rect(x, 18, 6, 10, DARK_WOOD).rect(x + 1, 19, 4, 8, "#FFE0A8").rect(x + 3, 19, 1, 8, DARK_WOOD).rect(x + 1, 23, 4, 1, DARK_WOOD); }
    g.rect(14, 21, 20, 10, COCOA).rect(15, 26, 8, 5, "#FFE0A8").rect(25, 26, 8, 5, "#FFE0A8");
    for (const x of [15, 19]) g.rect(x, 21, 4, 5, BLUE); for (const x of [25, 29]) g.rect(x, 21, 4, 5, RED);
    g.rect(18, 22, 1, 4, LIGHT_BLUE).rect(28, 22, 1, 4, LIGHT_CORAL).rect(23, 21, 2, 10, DARK_WOOD);
  }],
  beach: [38, 26, { x: 8, y: 7, width: 22, height: 5, ink: BLUE }, (g) => {
    // Reeds on the roof, open sides, straw mats inside.
    for (let j = 0; j < 5; j++) for (let i = 4 - j; i < 34 + j; i++) g.rect(i, 1 + j, 1, 1, (i + j) % 3 ? SAND : DARK_GOLD);
    g.rect(3, 6, 32, 15, "#FFE6C4").rect(2, 20, 34, 3, WOOD).rect(4, 23, 2, 2, DARK_WOOD).rect(32, 23, 2, 2, DARK_WOOD).outline(INK);
    g.rect(7, 6, 24, 7, INK).rect(8, 7, 22, 5, WHITE).rect(5, 14, 28, 6, WATER).rect(5, 18, 28, 2, BLUE).rect(5, 18, 28, 1, WHITE);
    for (const x of [4, 13, 23, 33]) g.rect(x, 13, 1, 7, DARK_WOOD);
    // The flag that says ice.
    g.rect(16, 13, 6, 6, WHITE).rect(16, 13, 6, 1, BLUE).rect(16, 18, 6, 1, BLUE).art(16, 14, ["..r...", "rrr.r.", "..rr..", "rr.rr."], { r: RED });
    g.rect(7, 18, 5, 1, WOOD).rect(26, 18, 5, 1, WOOD).rect(9, 16, 1, 2, CORAL).rect(28, 16, 1, 2, GOLD);
  }],
};

type NewGoodId = "melonBread" | "sandwich" | "cake" | "postcard" | "stamps" | "envelope" | "cracker" | "daruma" | "luckyCat" | "shavedIce" | "watermelon" | "strawHat";
export const MORE_GOODS: Record<NewGoodId & GoodId, Drawing> = {
  melonBread: [15, 11, (g) => { g.ellipse(7.5, 6.5, 6, 4.5, GOLD).rect(2, 8, 11, 2, DARK_GOLD).outline(INK); for (let i = 0; i < 3; i++) g.rect(4 + i * 3, 3, 1, 5, DARK_GOLD); g.rect(3, 5, 9, 1, DARK_GOLD).rect(4, 3, 2, 1, CREAM); }],
  sandwich: [16, 12, (g) => { for (let j = 0; j < 9; j++) g.rect(1, 1 + j, 2 + Math.round(j * 1.4), 1, CREAM); g.rect(1, 6, 9, 1, RED).rect(1, 7, 11, 1, GOLD).rect(1, 4, 6, 1, DEEP_PINK).outline(INK).rect(1, 9, 13, 1, LIGHT_WOOD); }],
  cake: [15, 13, (g) => { g.rect(1, 5, 13, 7, CREAM).rect(1, 5, 13, 2, WHITE).rect(1, 9, 13, 1, DEEP_PINK).rect(6, 2, 3, 3, RED).outline(INK).rect(7, 1, 1, 1, DARK_WOOD).rect(6, 3, 1, 1, PINK); }],
  postcard: [17, 12, (g) => { g.rect(1, 1, 15, 10, WHITE).outline(INK).rect(2, 2, 7, 8, WATER).rect(2, 8, 7, 2, SAND).rect(4, 4, 3, 3, CORAL).rect(12, 2, 3, 3, RED).rect(11, 7, 4, 1, STONE).rect(11, 9, 3, 1, STONE); }],
  stamps: [16, 13, (g) => { for (const [x, y, c] of [[1, 1, PINK], [8, 1, LILAC], [1, 7, GOLD], [8, 7, LIGHT_BLUE]] as const) g.rect(x, y, 7, 5, WHITE).rect(x + 1, y + 1, 5, 3, c); g.outline(INK).rect(3, 3, 2, 1, RED).rect(10, 2, 2, 2, WHITE).rect(3, 8, 3, 2, DARK_CORAL).rect(10, 9, 3, 1, BLUE); }],
  envelope: [17, 12, (g) => { g.rect(1, 1, 15, 10, CREAM).outline(INK); for (let i = 0; i < 7; i++) g.rect(1 + i, 1 + Math.round(i * 0.8), 1, 1, WOOD).rect(15 - i, 1 + Math.round(i * 0.8), 1, 1, WOOD); g.rect(7, 5, 3, 3, RED); }],
  cracker: [18, 12, (g) => { g.ellipse(6, 6.5, 5, 5, DARK_GOLD).ellipse(12, 6.5, 5, 5, GOLD).outline(INK).rect(10, 5, 4, 6, INK).rect(3, 4, 2, 1, CREAM).rect(13, 3, 2, 1, CREAM).rect(3, 8, 2, 1, WOOD); }],
  daruma: [14, 15, (g) => { g.ellipse(7, 8, 6, 6.4, RED).outline(INK).ellipse(7, 7, 4, 3, CREAM).rect(4, 5, 2, 1, INK).rect(8, 5, 2, 1, INK).rect(4, 6, 2, 2, WHITE).rect(8, 6, 2, 2, WHITE).rect(5, 6, 1, 1, INK).rect(5, 9, 4, 1, INK).rect(5, 11, 4, 1, GOLD).rect(6, 12, 2, 1, GOLD); }],
  luckyCat: [14, 17, (g) => {
    g.rect(2, 3, 9, 6, WHITE).rect(2, 1, 2, 2, WHITE).rect(9, 1, 2, 2, WHITE).rect(3, 9, 8, 7, WHITE).rect(11, 1, 2, 8, WHITE).outline(INK);
    g.rect(2, 2, 1, 1, PINK).rect(10, 2, 1, 1, PINK).rect(4, 5, 1, 2, INK).rect(8, 5, 1, 2, INK).rect(6, 7, 1, 1, DEEP_PINK).rect(3, 9, 8, 1, RED).rect(6, 10, 2, 2, GOLD).rect(5, 12, 4, 3, GOLD).rect(6, 13, 2, 1, DARK_GOLD);
  }],
  shavedIce: [14, 17, (g) => { g.ellipse(7, 6, 5, 5, WHITE).rect(3, 3, 8, 3, DEEP_PINK).rect(4, 2, 6, 1, DEEP_PINK).rect(2, 9, 10, 3, LIGHT_BLUE).rect(4, 12, 6, 2, LIGHT_BLUE).rect(3, 14, 8, 2, LIGHT_BLUE).outline(INK).rect(4, 6, 2, 1, PINK).rect(8, 7, 2, 1, PINK).rect(3, 10, 1, 1, WHITE).rect(10, 0, 1, 4, CORAL); }],
  watermelon: [18, 11, (g) => { for (let j = 0; j < 8; j++) g.rect(1 + Math.round(j * 0.9), 1 + j, 16 - Math.round(j * 0.9) * 2, 1, RED); g.outline(INK).rect(1, 1, 16, 1, "#F06A7B"); for (const [x, y] of [[4, 3], [8, 3], [12, 3], [6, 5], [10, 5], [8, 7]]) g.rect(x, y, 1, 1, INK); g.rect(2, 3, 1, 1, WHITE).rect(15, 3, 1, 1, WHITE).rect(6, 8, 6, 1, WHITE); }],
  strawHat: [20, 10, (g) => { g.rect(6, 1, 8, 5, SAND).rect(1, 6, 18, 3, SAND).outline(INK).rect(6, 5, 8, 1, RED).rect(3, 7, 14, 1, DARK_GOLD).rect(8, 2, 1, 3, DARK_GOLD).rect(11, 2, 1, 3, DARK_GOLD); }],
};

type NewFixture = Exclude<Fixture["art"], "blackboard" | "desk" | "schoolbag" | "bicycle" | "map" | "phone">;
export const MORE_FIXTURES: Record<NewFixture, Drawing> = {
  bookshelf: [26, 26, (g) => {
    g.rect(1, 1, 24, 24, WOOD).outline(INK);
    for (const y of [3, 10, 17]) { g.rect(3, y, 20, 6, COCOA); for (let i = 0; i < 9; i++) g.rect(3 + i * 2 + (i > 5 ? 1 : 0), y + (i * y) % 3, 2, 6 - ((i * y) % 3), [CORAL, WISTERIA, GOLD, WHITE, BLUE, DEEP_PINK][(i + y) % 6]); }
  }],
  newspaper: [18, 13, (g) => { g.rect(1, 1, 16, 11, WHITE).outline(INK).rect(2, 2, 14, 2, INK).rect(2, 5, 6, 5, STONE).rect(3, 6, 4, 3, LILAC); for (const y of [5, 7, 9]) g.rect(10, y, 6, 1, DARK_STONE); g.rect(3, 2, 5, 1, WHITE); }],
  computer: [17, 14, (g) => { g.rect(1, 1, 15, 9, DARK_STONE).rect(7, 10, 3, 1, STONE).rect(3, 11, 11, 2, STONE).outline(INK).rect(2, 2, 13, 7, WATER).rect(4, 4, 6, 1, DARK_WISTERIA).rect(4, 6, 8, 1, WISTERIA).rect(4, 11, 9, 1, WHITE); }],
  medicine: [14, 13, (g) => { g.rect(2, 4, 7, 8, WHITE).rect(3, 1, 5, 3, CORAL).outline(INK).rect(3, 6, 5, 3, LILAC).rect(4, 7, 3, 1, DARK_WISTERIA).ellipse(11.5, 10.5, 1.6, 1.6, GOLD); }],
  bed: [29, 17, (g) => { g.rect(1, 2, 2, 14, STONE).rect(26, 6, 2, 10, STONE).rect(3, 8, 23, 5, WHITE).rect(12, 7, 14, 6, LIGHT_BLUE).rect(4, 5, 8, 4, CREAM).outline(INK).rect(12, 8, 1, 5, BLUE).rect(16, 9, 8, 1, WHITE).rect(3, 13, 23, 1, STONE); }],
  wheelchair: [20, 20, (g) => {
    g.ellipse(9, 13, 6, 6, INK).ellipse(9, 13, 4.6, 4.6, LILAC).rect(8, 8, 1, 10, INK).rect(4, 12, 10, 1, INK).ellipse(16, 17, 2.4, 2.4, INK).ellipse(16, 17, 1.1, 1.1, STONE);
    g.rect(4, 2, 2, 9, WISTERIA).rect(5, 9, 11, 2, WISTERIA).rect(1, 2, 4, 1, INK).rect(15, 10, 1, 6, STONE).rect(15, 15, 5, 1, INK).rect(8, 6, 6, 1, STONE);
  }],
  penguin: [16, 20, (g) => { g.ellipse(8, 11, 5.6, 7.4, INK).ellipse(8, 5, 4, 4, INK).ellipse(8.5, 12.5, 3.6, 5.4, WHITE).rect(6, 4, 2, 2, WHITE).rect(9, 4, 2, 2, WHITE).rect(6, 4, 1, 1, INK).rect(10, 4, 1, 1, INK).rect(7, 6, 3, 1, GOLD).rect(4, 18, 3, 1, GOLD).rect(9, 18, 3, 1, GOLD).rect(1, 9, 2, 5, INK).rect(13, 9, 2, 5, INK); }],
  jellyfish: [28, 20, (g) => {
    g.rect(0, 0, 28, 19, INK).rect(1, 1, 26, 17, BLUE).rect(1, 1, 26, 4, "#6E95E6");
    for (const [x, y, c, t] of [[4, 4, PINK, DEEP_PINK], [15, 7, WHITE, LILAC]] as const) { g.ellipse(x + 4, y + 3, 4, 3, c).rect(x, y + 3, 8, 2, c).rect(x + 1, y + 2, 2, 1, WHITE); for (let i = 0; i < 4; i++) g.rect(x + i * 2, y + 5 + (i % 2), 1, 4, t); }
    g.rect(24, 3, 1, 1, WHITE).rect(22, 5, 1, 1, WHITE).rect(3, 15, 1, 1, WHITE);
  }],
  turtle: [26, 13, (g) => { g.ellipse(12, 6.5, 8, 5, DARK_GOLD).rect(3, 7, 17, 3, SAND).rect(19, 3, 5, 5, SAND).rect(4, 10, 4, 2, SAND).rect(15, 10, 4, 2, SAND).rect(1, 8, 3, 1, SAND).outline(INK).rect(8, 3, 3, 3, GOLD).rect(13, 3, 3, 3, GOLD).rect(10, 6, 3, 2, GOLD).rect(22, 4, 1, 2, INK); }],
  bell: [16, 26, (g) => { g.rect(0, 0, 16, 2, DARK_WOOD).ellipse(8, 7, 5, 5, GOLD).outline(INK).rect(4, 8, 8, 1, DARK_GOLD).rect(5, 4, 2, 2, CREAM).rect(7, 10, 2, 2, INK); for (let y = 12; y < 24; y++) g.rect(7, y, 3, 1, Math.floor(y / 2) % 2 ? RED : WHITE); g.rect(6, 23, 5, 2, RED); }],
  fortune: [18, 15, (g) => { g.rect(2, 4, 8, 10, RED).rect(3, 3, 6, 1, DARK_RED).rect(6, 0, 1, 4, LIGHT_WOOD).rect(12, 3, 5, 11, WHITE).outline(INK).rect(4, 6, 4, 6, CREAM).rect(5, 7, 2, 1, INK).rect(5, 9, 2, 1, INK).rect(13, 4, 3, 2, RED); for (const y of [7, 9, 11]) g.rect(13, y, 3, 1, STONE); }],
  wishes: [26, 17, (g) => { g.rect(0, 1, 26, 2, RED).rect(2, 3, 2, 14, RED).rect(22, 3, 2, 14, RED); for (const [x, y] of [[5, 5], [13, 5], [9, 11]]) g.rect(x + 1, y, 5, 1, LIGHT_WOOD).rect(x, y + 1, 7, 4, LIGHT_WOOD).rect(x + 3, y - 2, 1, 2, RED).rect(x + 1, y + 2, 5, 1, DARK_WOOD).rect(x + 1, y + 3, 3, 1, DARK_WOOD); g.outline(INK); }],
  hotBath: [29, 17, (g) => { g.rect(1, 9, 27, 7, WOOD).rect(1, 9, 27, 2, LIGHT_WOOD).rect(3, 8, 23, 2, WATER).outline(INK); for (const x of [7, 13, 19]) g.rect(x, 13, 1, 3, DARK_WOOD).rect(x, 3, 1, 2, WHITE).rect(x + 1, 1, 1, 2, WHITE).rect(x + 1, 5, 1, 2, WHITE); g.rect(21, 6, 4, 2, GOLD); }],
  towel: [17, 13, (g) => { g.rect(1, 8, 15, 4, WHITE).rect(2, 4, 13, 4, WISTERIA).rect(3, 1, 11, 3, CORAL).outline(INK).rect(2, 10, 13, 1, LILAC).rect(3, 6, 11, 1, LILAC).rect(4, 2, 9, 1, LIGHT_CORAL); }],
  milk: [9, 16, (g) => { g.rect(3, 1, 3, 2, BLUE).rect(3, 3, 3, 2, WHITE).rect(2, 5, 5, 10, WHITE).outline(INK).rect(2, 9, 5, 3, LIGHT_BLUE).rect(4, 10, 1, 1, BLUE).rect(6, 6, 1, 8, CREAM); }],
};

export const SIGHT_DRAWINGS: Record<Exclude<SightArt, "trafficLight" | "vending" | "postbox" | "cherryTree" | "stoneLantern" | "pine" | "parasol" | "boatSail">, Drawing> = {
  busStop: [14, 26, (g) => { g.ellipse(7, 5, 5, 5, WHITE).rect(6, 10, 2, 14, STONE).rect(3, 11, 8, 6, CREAM).rect(3, 23, 8, 2, DARK_STONE).outline(INK).rect(4, 3, 6, 4, CORAL).rect(5, 4, 4, 1, WHITE).rect(5, 7, 1, 1, INK).rect(8, 7, 1, 1, INK); for (const y of [12, 14]) g.rect(4, y, 6, 1, WISTERIA); }],
  swings: [36, 26, (g) => { g.rect(2, 1, 32, 2, CORAL); for (let j = 0; j < 23; j++) for (const x of [4, 31]) g.rect(x - Math.floor(j / 8), 3 + j, 1, 1, CORAL).rect(x + Math.floor(j / 8), 3 + j, 1, 1, DARK_CORAL); for (const x of [10, 20]) g.rect(x, 3, 1, 15, STONE).rect(x + 5, 3, 1, 15, STONE).rect(x - 1, 18, 8, 2, x === 10 ? GOLD : WISTERIA); }],
  bench: [26, 13, (g) => { g.rect(2, 1, 22, 2, WOOD).rect(2, 4, 22, 2, WOOD).rect(1, 7, 24, 2, LIGHT_WOOD).rect(3, 9, 2, 3, DARK_STONE).rect(21, 9, 2, 3, DARK_STONE).outline(INK); }],
  sandCastle: [22, 17, (g) => { g.rect(2, 11, 18, 5, SAND).rect(3, 6, 5, 5, SAND).rect(14, 6, 5, 5, SAND).rect(8, 8, 6, 3, SAND); for (const x of [3, 7, 14, 18]) g.rect(x, 5, 1, 1, SAND); g.outline(INK).rect(10, 12, 3, 4, COCOA).rect(5, 8, 1, 2, COCOA).rect(16, 8, 1, 2, COCOA).rect(11, 1, 1, 7, DARK_WOOD).rect(12, 1, 4, 3, RED).rect(2, 14, 7, 1, DARK_GOLD); }],
  boat: [44, 26, (g) => { for (let j = 0; j < 8; j++) g.rect(1 + j, 16 + j, 42 - j * 2 + (j < 3 ? 0 : -1), 1, j < 2 ? BLUE : WHITE); g.rect(20, 8, 11, 8, WHITE).rect(18, 6, 15, 2, BLUE).rect(12, 1, 1, 15, DARK_WOOD).outline(INK).rect(22, 10, 7, 4, GLASS).rect(22, 10, 1, 4, WHITE).rect(13, 2, 6, 4, CORAL).rect(14, 3, 2, 2, WHITE).rect(4, 19, 34, 1, CORAL).ellipse(36, 18, 2, 2, GOLD); }],
  lighthouse: [22, 56, (g) => {
    for (let j = 0; j < 38; j++) { const half = 4 + Math.floor(j / 13); g.rect(11 - half, 16 + j, half * 2, 1, Math.floor(j / 8) % 2 ? RED : WHITE).rect(11 + half - 2, 16 + j, 2, 1, Math.floor(j / 8) % 2 ? DARK_RED : STONE); }
    g.rect(5, 14, 12, 2, STONE).rect(7, 7, 8, 7, GOLD).rect(6, 5, 10, 2, RED).rect(8, 3, 6, 2, RED).rect(10, 0, 2, 3, DARK_STONE).rect(2, 53, 18, 2, STONE).outline(INK);
    g.rect(9, 8, 2, 5, CREAM).rect(12, 7, 1, 7, INK).rect(9, 46, 4, 7, COCOA).rect(10, 26, 2, 3, INK).rect(10, 36, 2, 3, INK);
  }],
  gate: [40, 34, (g) => {
    g.rect(1, 1, 38, 2, INK).rect(0, 0, 3, 2, INK).rect(37, 0, 3, 2, INK).rect(2, 3, 36, 4, RED).rect(6, 11, 28, 3, RED).rect(8, 7, 5, 27, RED).rect(27, 7, 5, 27, RED).rect(8, 7, 1, 27, "#F06A7B").rect(27, 7, 1, 27, "#F06A7B").rect(7, 30, 7, 4, INK).rect(26, 30, 7, 4, INK).rect(17, 6, 6, 6, COCOA).rect(18, 7, 4, 4, GOLD);
  }],
};

export const PARASOL: Drawing = [26, 27, (g) => { for (let j = 0; j < 7; j++) { const half = 3 + Math.round(j * 1.4); for (let i = 13 - half; i < 13 + half; i++) g.rect(i, 1 + j, 1, 1, Math.floor((i + 1) / 5) % 2 ? CORAL : WHITE); } g.outline(INK).rect(12, 8, 2, 19, DARK_WOOD); }];
export const SAIL: Drawing = [18, 17, (g) => { for (let j = 0; j < 11; j++) g.rect(9, 1 + j, 1 + Math.round(j * 0.7), 1, WHITE).rect(7 - Math.round(j * 0.5), 2 + j, 1 + Math.round(j * 0.5), 1, LILAC); g.rect(8, 0, 1, 13, DARK_WOOD).rect(1, 13, 16, 1, CORAL).rect(3, 14, 12, 2, DARK_CORAL); }];
export const PINE: Drawing = [30, 36, (g) => {
  // A pine, bent by the wind off the sea, in the violet of the woods.
  for (let j = 0; j < 24; j++) g.rect(12 + Math.round(Math.sin(j / 7) * 3), 12 + j, 3, 1, DARK_WOOD).rect(12 + Math.round(Math.sin(j / 7) * 3), 12 + j, 1, 1, WOOD);
  for (const [x, y, w] of [[10, 5, 9], [20, 9, 8], [6, 13, 6], [22, 17, 5]] as const) g.ellipse(x, y + 1, w, 3.4, DARK_WISTERIA).ellipse(x, y, w - 1, 2.6, WISTERIA).rect(x - 3, y - 1, 4, 1, LILAC);
}];
