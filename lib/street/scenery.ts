import { PixelGrid, type PixelLayer } from "@/lib/street/pixels";

/** Bigger pixel art for the town: Tama close up, trees, lanterns, the train and one picture per game. */

const INK = "#2A1C18";
const COCOA = "#4B2A20";
const WOOD = "#C08A5A";
const DARK_WOOD = "#7A4B3A";
const WHITE = "#FFFFFF";
const CREAM = "#FFF3DC";
const CORAL = "#FF7F5C";
const DARK_CORAL = "#D9553A";
const GOLD = "#FFB938";
const DARK_GOLD = "#C97F1E";
const WISTERIA = "#A98BEB";
const DARK_WISTERIA = "#7657B8";
const LILAC = "#DCCEFC";
const PINK = "#FFC2CF";
const DEEP_PINK = "#F291A8";
const STONE = "#B8ADB0";
const RED = "#D63A4F";

export interface Picture { width: number; height: number; layers: PixelLayer[] }

const cache = new Map<string, Picture>();
export function picture(id: string, width: number, height: number, draw: (g: PixelGrid) => void): Picture {
  const found = cache.get(id);
  if (found) return found;
  const grid = new PixelGrid(width, height);
  draw(grid);
  const made = { width, height, layers: grid.layers() };
  cache.set(id, made);
  return made;
}

/** Tama close up, 34 x 36. The raised paw is drawn apart, so it can wave. */
export type BigTamaPose = "look" | "wave" | "happy" | "sleep" | "sad";
export function bigTama(pose: BigTamaPose): Picture {
  return picture(`tama-${pose}`, 36, 38, (g) => {
    if (pose === "sleep") {
      g.ellipse(19, 29, 14, 7, WHITE).ellipse(25, 26, 6, 4, CORAL).ellipse(11, 27, 9, 7, WHITE);
      ear(g, 3, 18, 1, CORAL); ear(g, 13, 18, -1, COCOA);
      g.rect(18, 33, 14, 3, WHITE).rect(29, 32, 3, 3, COCOA);
      g.outline(INK);
      g.rect(6, 28, 3, 1, INK).rect(13, 28, 3, 1, INK).rect(10, 30, 2, 1, DEEP_PINK);
      return;
    }
    // Tail, body, feet.
    g.rect(27, 20, 3, 11, WHITE).rect(28, 17, 3, 5, COCOA).rect(26, 29, 3, 4, WHITE);
    g.ellipse(17, 28, 10, 8, WHITE).rect(9, 30, 16, 6, WHITE).ellipse(23, 27, 4, 4, CORAL);
    // Head and ears.
    ear(g, 4, 1, 1, CORAL); ear(g, 23, 1, -1, COCOA);
    g.ellipse(17, 14, 14, 10, WHITE);
    g.rect(6, 6, 6, 2, CORAL).rect(5, 8, 5, 2, CORAL).rect(23, 6, 5, 2, COCOA).rect(25, 8, 4, 1, COCOA);
    g.outline(INK);
    // Collar and bell.
    g.rect(10, 23, 14, 2, RED).rect(15, 24, 4, 3, GOLD).rect(16, 26, 2, 1, INK);
    // Feet.
    g.rect(13, 33, 1, 3, INK).rect(20, 33, 1, 3, INK);
    // Face.
    if (pose === "happy") {
      g.art(8, 13, [".kk.", "k..k"], { k: INK }).art(22, 13, [".kk.", "k..k"], { k: INK });
      g.rect(15, 18, 4, 2, RED).rect(16, 19, 2, 1, PINK);
    } else {
      g.rect(9, 12, 3, 4, INK).rect(22, 12, 3, 4, INK).rect(10, 12, 2, 1, WHITE).rect(23, 12, 2, 1, WHITE);
      if (pose === "sad") g.art(14, 18, [".kkkk.", "k....k"], { k: INK }).rect(8, 17, 1, 3, WISTERIA);
      else g.art(13, 17, ["k..k..k.", ".kk.kk.."], { k: INK });
    }
    g.rect(16, 16, 2, 1, DEEP_PINK).rect(5, 17, 3, 2, PINK).rect(26, 17, 3, 2, PINK);
  });
}

function ear(g: PixelGrid, x: number, y: number, way: 1 | -1, colour: string) {
  // A stepped triangle leaning outwards.
  for (let j = 0; j < 7; j++) {
    const w = 2 + j;
    g.rect(way === 1 ? x : x + 7 - w, y + j, w, 1, colour);
    if (j > 2) g.rect(way === 1 ? x + 1 : x + 7 - w + 1, y + j, w - 3, 1, PINK);
  }
}

export const tamaPaw = () =>
  picture("paw", 9, 13, (g) => {
    g.rect(2, 1, 5, 11, WHITE).rect(1, 2, 7, 4, WHITE).outline(INK);
    g.rect(3, 3, 1, 1, DEEP_PINK).rect(5, 3, 1, 1, DEEP_PINK).rect(3, 5, 3, 1, DEEP_PINK);
  });

export const pawPrint = () =>
  picture("paw-print", 14, 13, (g) => {
    g.rect(4, 7, 6, 5, WHITE).rect(3, 8, 8, 3, WHITE);
    for (const [x, y] of [[0, 4], [3, 1], [8, 1], [11, 4]]) g.rect(x, y, 3, 4, WHITE);
  });

/** Blossom, maple and ginkgo: no green, on purpose. */
const LEAVES = {
  blossom: [PINK, DEEP_PINK, WHITE],
  maple: [CORAL, DARK_CORAL, "#FFA98E"],
  ginkgo: [GOLD, DARK_GOLD, "#FFD98A"],
  wisteria: [WISTERIA, DARK_WISTERIA, LILAC],
};
export type TreeKind = keyof typeof LEAVES;

export function tree(kind: TreeKind): Picture {
  return picture(`tree-${kind}`, 24, 30, (g) => {
    const [leaf, shade, light] = LEAVES[kind];
    g.rect(11, 16, 3, 14, DARK_WOOD).rect(11, 16, 1, 14, WOOD).rect(9, 28, 7, 2, DARK_WOOD).rect(8, 19, 3, 1, DARK_WOOD).rect(14, 21, 3, 1, DARK_WOOD);
    g.ellipse(7, 14, 6, 5, shade).ellipse(18, 14, 6, 5, shade).ellipse(12, 9, 9, 8, shade);
    g.ellipse(7, 13, 6, 4.4, leaf).ellipse(18, 13, 5.6, 4.4, leaf).ellipse(12, 8, 8.4, 7.2, leaf);
    for (const [x, y] of [[7, 4], [12, 3], [9, 8], [4, 12], [16, 7], [18, 11], [13, 12], [8, 15]]) g.rect(x, y, 2, 1, light).rect(x + 1, y - 1, 1, 1, light);
    for (const [x, y] of [[15, 5], [6, 9], [12, 15], [20, 14], [10, 11]]) g.rect(x, y, 2, 1, shade);
  });
}

export const lantern = () =>
  picture("lantern", 14, 20, (g) => {
    g.rect(6, 0, 2, 3, INK).rect(4, 3, 6, 2, INK).ellipse(7, 10, 6, 6, CORAL).rect(4, 5, 6, 10, CORAL);
    for (const y of [7, 10, 13]) g.rect(2, y, 10, 1, DARK_CORAL);
    g.rect(3, 8, 2, 4, "#FFA98E").rect(4, 15, 6, 2, INK).rect(6, 17, 2, 3, GOLD);
  });

export const torii = () =>
  picture("torii", 40, 34, (g) => {
    g.rect(1, 1, 38, 2, INK).rect(0, 0, 3, 2, INK).rect(37, 0, 3, 2, INK).rect(2, 3, 36, 4, RED).rect(6, 11, 28, 3, RED);
    g.rect(8, 7, 5, 27, RED).rect(27, 7, 5, 27, RED).rect(8, 7, 1, 27, "#F06A7B").rect(27, 7, 1, 27, "#F06A7B");
    g.rect(7, 30, 7, 4, INK).rect(26, 30, 7, 4, INK).rect(17, 6, 6, 6, COCOA).rect(18, 7, 4, 4, GOLD);
  });

export const vending = () =>
  picture("vending", 16, 26, (g) => {
    g.rect(0, 0, 16, 25, CORAL).rect(0, 0, 1, 25, "#FFA98E").rect(15, 0, 1, 25, DARK_CORAL).rect(1, 25, 3, 1, INK).rect(12, 25, 3, 1, INK);
    g.rect(2, 2, 12, 12, CREAM);
    [WISTERIA, GOLD, DARK_WISTERIA, CORAL].forEach((c, i) => g.rect(3 + i * 3, 3, 2, 4, c));
    [GOLD, WHITE, CORAL, WISTERIA].forEach((c, i) => g.rect(3 + i * 3, 9, 2, 4, c));
    g.rect(2, 7, 12, 1, STONE).rect(2, 13, 12, 1, STONE).rect(11, 16, 3, 4, WHITE).rect(3, 20, 8, 3, INK);
  });

export const postbox = () =>
  picture("postbox", 12, 20, (g) => {
    g.rect(1, 1, 10, 12, RED).rect(2, 0, 8, 1, RED).rect(0, 2, 12, 1, "#A02236").rect(3, 5, 6, 1, INK).rect(3, 7, 6, 3, WHITE).rect(4, 13, 4, 6, "#A02236").rect(2, 19, 8, 1, INK);
  });

/** Two carriages, seen from the side. */
export const train = () =>
  picture("train", 76, 15, (g) => {
    for (const x of [0, 39]) {
      g.rect(x + 1, 0, 35, 12, CREAM).rect(x, 1, 37, 11, CREAM).rect(x, 8, 37, 2, CORAL).rect(x, 0, 37, 1, STONE);
      for (let i = 0; i < 4; i++) g.rect(x + 3 + i * 8, 3, 6, 4, DARK_WISTERIA).rect(x + 3 + i * 8, 3, 2, 1, LILAC);
      for (const w of [4, 10, 24, 30]) g.rect(x + w, 12, 3, 2, INK);
    }
    g.rect(37, 9, 2, 2, INK).rect(73, 3, 3, 5, DARK_WISTERIA).rect(75, 9, 1, 2, GOLD);
  });

export const fuji = () =>
  picture("fuji", 92, 34, (g) => {
    for (let j = 0; j < 34; j++) {
      const half = 5 + Math.round(j * 1.2);
      g.rect(46 - half, j, half * 2, 1, "var(--scene-far)");
      if (j < 9 || (j < 13 && j % 2)) g.rect(46 - half + (j > 8 ? 4 : 0), j, half * 2 - (j > 8 ? 8 : 0), 1, "var(--scene-snow)");
    }
    for (let i = 0; i < 6; i++) g.rect(31 + i * 6, 9, 3, 3 + (i % 3), "var(--scene-snow)");
  });

export const sun = () =>
  picture("sun", 30, 30, (g) => { g.ellipse(15, 15, 15, 15, "var(--scene-sun)"); });

export const cloud = () =>
  picture("cloud", 26, 9, (g) => { g.rect(2, 4, 22, 4, WHITE).rect(0, 5, 26, 2, WHITE).rect(6, 2, 8, 3, WHITE).rect(8, 0, 5, 3, WHITE).rect(15, 1, 6, 4, WHITE).rect(3, 8, 18, 1, LILAC); });

/** The menu's pictures, 16 x 16. */
const MENU_ART = {
  Today: (g) => { g.rect(1, 3, 14, 12, WHITE).rect(1, 3, 14, 4, CORAL).outline(INK).rect(4, 1, 2, 4, INK).rect(10, 1, 2, 4, INK).ellipse(8, 11, 2.6, 2.6, RED); },
  Learn: (g) => { g.rect(0, 1, 16, 2, INK).rect(1, 3, 14, 2, RED).rect(2, 7, 12, 1, RED).rect(3, 5, 2, 10, RED).rect(11, 5, 2, 10, RED).rect(3, 14, 2, 2, INK).rect(11, 14, 2, 2, INK); },
  Stories: (g) => { g.rect(1, 3, 6, 10, WHITE).rect(9, 3, 6, 10, WHITE).rect(7, 4, 2, 10, WISTERIA).outline(INK); for (const y of [5, 7, 9]) g.rect(2, y, 4, 1, WISTERIA).rect(10, y, 4, 1, WISTERIA); g.rect(11, 3, 2, 5, CORAL); },
  Practice: (g) => { for (let i = 0; i < 8; i++) g.rect(12 - i, 1 + i, 3, 2, i < 6 ? DARK_WOOD : CORAL); g.rect(3, 9, 4, 3, INK).rect(2, 11, 3, 3, INK).rect(1, 14, 12, 1, WISTERIA); },
  Street: (g) => { g.rect(1, 7, 14, 8, CREAM).rect(9, 9, 4, 6, DARK_WOOD).rect(3, 9, 4, 3, WISTERIA).outline(INK); for (let i = 0; i < 16; i++) g.rect(i, 2, 1, i % 4 < 2 ? 5 : 4, Math.floor(i / 2) % 2 ? WHITE : CORAL); g.rect(0, 1, 16, 1, INK); },
} satisfies Record<string, (g: PixelGrid) => void>;
export type MenuArt = keyof typeof MENU_ART;
export const menuArt = (id: MenuArt) => picture(`menu-${id}`, 16, 16, MENU_ART[id]);

/** 20 x 20 pictures, one for each practice mode. */
const GAME_ART = {
  chat: (g) => {
    g.rect(1, 2, 12, 8, WHITE).rect(3, 10, 2, 2, WHITE).rect(8, 9, 11, 7, CORAL).rect(15, 16, 2, 2, CORAL).outline(INK);
    g.rect(3, 4, 8, 1, WISTERIA).rect(3, 6, 5, 1, WISTERIA).rect(10, 11, 7, 1, WHITE).rect(10, 13, 5, 1, WHITE);
  },
  particle: (g) => {
    g.rect(2, 11, 6, 6, GOLD).rect(12, 11, 6, 6, GOLD).rect(7, 3, 6, 6, CORAL).outline(INK);
    g.rect(9, 5, 2, 2, WHITE).rect(4, 13, 2, 2, WHITE).rect(14, 13, 2, 2, WHITE).rect(9, 13, 2, 2, INK);
  },
  order: (g) => {
    g.rect(1, 3, 7, 4, WISTERIA).rect(10, 3, 8, 4, GOLD).rect(1, 9, 10, 4, CORAL).rect(13, 9, 5, 4, WHITE).rect(4, 15, 12, 3, LILAC).outline(INK);
  },
  verbs: (g) => {
    g.ellipse(10, 10, 7.5, 7.5, GOLD).outline(INK).ellipse(10, 10, 3, 3, CREAM);
    for (const [x, y] of [[9, 1], [9, 17], [1, 9], [17, 9]]) g.rect(x, y, 2, 2, GOLD);
    g.rect(9, 8, 2, 4, DARK_CORAL);
  },
  cards: (g) => {
    g.rect(3, 2, 9, 12, WISTERIA).outline(INK).rect(8, 5, 9, 12, WHITE).rect(7, 5, 1, 13, INK).rect(17, 5, 1, 13, INK).rect(8, 4, 9, 1, INK).rect(8, 17, 9, 1, INK);
    g.rect(12, 7, 1, 7, CORAL).rect(10, 9, 5, 1, CORAL).rect(10, 13, 2, 1, CORAL).rect(13, 13, 2, 1, CORAL);
  },
  gap: (g) => {
    g.rect(1, 6, 5, 8, WHITE).rect(14, 6, 5, 8, WHITE).outline(INK).rect(8, 6, 1, 2, CORAL).rect(11, 6, 1, 2, CORAL).rect(8, 12, 1, 2, CORAL).rect(11, 12, 1, 2, CORAL).rect(8, 6, 4, 1, CORAL).rect(8, 13, 4, 1, CORAL).rect(2, 9, 3, 1, STONE).rect(15, 9, 3, 1, STONE);
  },
  quiz: (g) => {
    g.rect(2, 2, 7, 7, WHITE).rect(11, 2, 7, 7, PINK).rect(2, 11, 7, 7, GOLD).rect(11, 11, 7, 7, WHITE).outline(INK);
    g.ellipse(14.5, 5.5, 2.3, 2.3, RED).ellipse(14.5, 5.5, 1.2, 1.2, PINK).rect(4, 5, 3, 1, INK).rect(4, 14, 3, 1, INK).rect(13, 14, 3, 1, INK);
  },
  speed: (g) => {
    g.rect(8, 1, 4, 2, GOLD).ellipse(10, 11.5, 7, 7, CORAL).outline(INK).ellipse(10, 11.5, 5, 5, WHITE).rect(9, 7, 2, 5, INK).rect(10, 10, 4, 2, INK);
  },
  kanji: (g) => {
    g.rect(2, 1, 16, 17, CORAL).outline(INK).rect(4, 3, 12, 13, CREAM).rect(9, 4, 2, 11, INK).rect(5, 6, 10, 2, INK).rect(7, 9, 2, 2, INK).rect(5, 11, 2, 2, INK).rect(11, 9, 2, 2, INK).rect(13, 11, 2, 2, INK);
  },
  exam: (g) => {
    g.rect(3, 1, 14, 18, WHITE).outline(INK);
    for (const y of [4, 7]) g.rect(5, y, 10, 1, WISTERIA);
    g.ellipse(10, 13, 4.5, 4.5, RED).ellipse(10, 13, 3, 3, WHITE).rect(9, 12, 2, 2, RED);
  },
  brush: (g) => {
    for (let i = 0; i < 9; i++) g.rect(15 - i, 2 + i, 3, 2, i < 7 ? WOOD : GOLD);
    g.rect(4, 11, 4, 4, INK).rect(3, 13, 3, 3, INK).rect(2, 15, 2, 2, INK).rect(8, 17, 10, 1, WISTERIA).rect(5, 18, 7, 1, WISTERIA);
  },
  inkstone: (g) => {
    g.rect(2, 8, 13, 10, "#5B4A46").outline(INK).rect(4, 10, 9, 6, INK).rect(5, 11, 3, 1, WISTERIA);
    for (let i = 0; i < 6; i++) g.rect(17 - i, 1 + i * 1.5 | 0, 2, 3, CORAL);
    g.rect(10, 9, 2, 3, WHITE);
  },
  mic: (g) => {
    g.rect(7, 1, 6, 10, CORAL).outline(INK).rect(8, 3, 1, 5, "#FFA98E").rect(4, 8, 1, 4, INK).rect(15, 8, 1, 4, INK).rect(5, 12, 2, 2, INK).rect(13, 12, 2, 2, INK).rect(7, 14, 6, 1, INK).rect(9, 15, 2, 3, INK).rect(6, 18, 8, 1, INK);
  },
  dictation: (g) => {
    g.rect(2, 3, 12, 15, WHITE).outline(INK);
    for (const y of [6, 9, 12]) g.rect(4, y, 8, 1, WISTERIA);
    for (let i = 0; i < 7; i++) g.rect(17 - i, 6 + i, 2, 2, GOLD);
    g.rect(10, 13, 2, 2, INK);
  },
  headphones: (g) => {
    g.ellipse(10, 9, 8, 8, INK).ellipse(10, 10, 6, 7, "#00000000");
    for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) if (g.cells[y][x] === "#00000000" || (y > 12 && g.cells[y][x] === INK)) g.cells[y][x] = null;
    g.rect(1, 10, 4, 7, CORAL).rect(15, 10, 4, 7, CORAL).rect(5, 11, 1, 5, INK).rect(14, 11, 1, 5, INK).rect(8, 11, 4, 1, WISTERIA).rect(8, 14, 4, 1, WISTERIA);
  },
  falling: (g) => {
    g.rect(2, 2, 6, 5, CORAL).rect(12, 6, 6, 5, GOLD).rect(4, 11, 6, 5, WISTERIA).outline(INK);
    g.rect(4, 0, 1, 1, WHITE).rect(14, 2, 1, 2, WHITE).rect(6, 9, 1, 1, WHITE).rect(1, 18, 18, 2, COCOA);
  },
  missing: (g) => {
    g.rect(2, 2, 16, 16, CREAM).outline(INK).rect(5, 5, 10, 2, INK).rect(9, 4, 2, 11, INK);
    for (const [x, y] of [[4, 14], [6, 12], [12, 10], [14, 12], [15, 14]]) g.rect(x, y, 2, 1, CORAL);
  },
  pairs: (g) => {
    g.rect(1, 3, 8, 13, CORAL).rect(11, 3, 8, 13, CORAL).outline(INK).rect(3, 5, 4, 9, WHITE).rect(13, 5, 4, 9, WHITE);
    for (const x of [3, 13]) g.art(x, 8, ["r.r.", "rrr.", ".r.."], { r: RED });
  },
  shiritori: (g) => {
    g.rect(1, 2, 11, 7, WHITE).rect(3, 9, 2, 2, WHITE).rect(8, 10, 11, 7, WISTERIA).rect(15, 17, 2, 2, WISTERIA).outline(INK);
    g.rect(3, 4, 3, 3, INK).rect(8, 4, 2, 3, CORAL).rect(10, 12, 2, 3, CORAL).rect(14, 12, 3, 3, WHITE);
  },
  screen: (g) => {
    g.rect(1, 3, 18, 13, DARK_WISTERIA).rect(5, 17, 10, 1, INK).outline(INK).rect(3, 5, 14, 9, CREAM);
    for (let i = 0; i < 4; i++) g.rect(8 + i, 6 + i, 1, 7 - i * 2, CORAL);
  },
  record: (g) => {
    g.ellipse(10, 10, 8, 8, DARK_WISTERIA).outline(INK).ellipse(10, 10, 6, 6, WISTERIA).ellipse(10, 10, 5, 5, DARK_WISTERIA).ellipse(10, 10, 3, 3, CORAL).rect(9, 9, 2, 2, WHITE);
  },
  till: (g) => {
    g.rect(5, 2, 9, 5, DARK_WISTERIA).rect(2, 8, 16, 6, WISTERIA).rect(1, 14, 18, 4, DARK_WOOD).outline(INK).rect(6, 3, 7, 3, CREAM).rect(11, 4, 1, 1, INK);
    for (const x of [4, 7, 10, 13]) g.rect(x, 9, 2, 1, WHITE).rect(x, 11, 2, 1, GOLD);
    g.rect(8, 15, 4, 1, GOLD);
  },
} satisfies Record<string, (g: PixelGrid) => void>;

export type GameArt = keyof typeof GAME_ART;
export const gameArt = (id: GameArt) => picture(`game-${id}`, 20, 20, GAME_ART[id]);
