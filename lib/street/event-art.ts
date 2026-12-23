import type { EventId } from "@/lib/street/events";
import { picture, type Picture } from "@/lib/street/scenery";
import type { PixelGrid } from "@/lib/street/pixel-grid";

/** What stands out on the street for each event of the year, and the flags along it. No green, as elsewhere. */

const INK = "#2A1C18";
const WOOD = "#C08A5A";
const DARK_WOOD = "#7A4B3A";
const WHITE = "#FFFFFF";
const CREAM = "#FFF3DC";
const CORAL = "#FF7F5C";
const GOLD = "#FFB938";
const DARK_GOLD = "#C97F1E";
const WISTERIA = "#A98BEB";
const DARK_WISTERIA = "#7657B8";
const PINK = "#FFC2CF";
const DEEP_PINK = "#F291A8";
const RED = "#D63A4F";
const BLUE = "#4F7BD9";
const LIGHT_BLUE = "#9DB9F2";
const STRAW = "#D9B56A";
const PINE = "#2F6F73";

/** A triangle standing on row `foot`, one row narrower on each side every `steep` rows. */
function peak(g: PixelGrid, cx: number, top: number, foot: number, half: number, colour: string) {
  for (let y = top; y <= foot; y++) {
    const w = Math.max(1, Math.round((half * (y - top + 1)) / (foot - top + 1)));
    g.rect(cx - w, y, w * 2, 1, colour);
  }
}

const DRAWINGS: Record<EventId, (g: PixelGrid) => void> = {
  "new-year": (g) => {
    // Kadomatsu: bamboo and pine in a straw tub.
    g.rect(5, 6, 3, 14, STRAW).rect(10, 2, 3, 18, STRAW).rect(15, 8, 3, 12, STRAW);
    g.rect(5, 6, 3, 1, CREAM).rect(10, 2, 3, 1, CREAM).rect(15, 8, 3, 1, CREAM).rect(10, 9, 3, 1, DARK_GOLD);
    g.ellipse(4, 17, 4, 3, PINE).ellipse(18, 17, 4, 3, PINE).rect(3, 19, 16, 6, WOOD).rect(3, 21, 16, 1, DARK_WOOD).rect(3, 23, 16, 1, DARK_WOOD);
    g.outline(INK).rect(9, 18, 2, 2, RED).rect(13, 17, 2, 2, RED);
  },
  setsubun: (g) => {
    // An ogre mask over a box of beans.
    g.ellipse(11, 9, 8, 7, RED).rect(5, 1, 2, 4, GOLD).rect(15, 1, 2, 4, GOLD);
    g.rect(4, 18, 14, 8, WOOD).rect(4, 18, 14, 2, DARK_WOOD);
    g.outline(INK).rect(6, 7, 3, 2, WHITE).rect(13, 7, 3, 2, WHITE).rect(7, 8, 1, 1, INK).rect(14, 8, 1, 1, INK).rect(8, 12, 6, 2, INK).rect(9, 12, 1, 1, WHITE).rect(12, 12, 1, 1, WHITE);
    for (const [x, y] of [[6, 17], [9, 16], [12, 17], [15, 16], [8, 18], [13, 18]]) g.rect(x, y, 2, 2, STRAW);
  },
  valentine: (g) => {
    // A heart-shaped box with a ribbon, on a small table.
    g.ellipse(7, 9, 5, 5, DEEP_PINK).ellipse(15, 9, 5, 5, DEEP_PINK);
    peak(g, 11, 0, 0, 0, DEEP_PINK);
    for (let y = 10; y < 19; y++) g.rect(2 + (y - 10), y, 18 - 2 * (y - 10), 1, DEEP_PINK);
    g.rect(3, 20, 16, 2, WOOD).rect(5, 22, 2, 4, DARK_WOOD).rect(15, 22, 2, 4, DARK_WOOD);
    g.outline(INK).rect(10, 6, 2, 12, CREAM).rect(3, 10, 16, 2, CREAM).rect(8, 8, 2, 2, CREAM).rect(12, 8, 2, 2, CREAM);
  },
  hinamatsuri: (g) => {
    // Two dolls on red steps.
    g.rect(1, 18, 20, 4, RED).rect(0, 22, 22, 4, RED);
    peak(g, 6, 8, 17, 4, CORAL); peak(g, 16, 8, 17, 4, DARK_WISTERIA);
    g.ellipse(6, 7, 3, 3, CREAM).ellipse(16, 7, 3, 3, CREAM).rect(3, 3, 6, 2, INK).rect(14, 2, 4, 3, INK);
    g.outline(INK).rect(5, 7, 1, 1, INK).rect(7, 7, 1, 1, INK).rect(15, 7, 1, 1, INK).rect(17, 7, 1, 1, INK).rect(5, 12, 2, 4, GOLD).rect(15, 12, 2, 4, GOLD);
  },
  hanami: (g) => {
    // A cherry tree over a picnic cloth.
    g.rect(9, 10, 3, 14, DARK_WOOD).ellipse(10, 8, 9, 6, PINK).ellipse(5, 10, 5, 4, PINK).ellipse(16, 10, 5, 4, PINK);
    g.rect(1, 23, 20, 3, BLUE);
    g.outline(INK);
    for (const [x, y] of [[5, 6], [12, 4], [15, 9], [3, 11], [9, 10], [18, 11]]) g.rect(x, y, 2, 2, DEEP_PINK);
    g.rect(15, 21, 4, 2, RED).rect(3, 21, 1, 2, PINK).rect(4, 21, 1, 2, WHITE).rect(5, 21, 1, 2, WOOD);
  },
  kodomo: (g) => {
    // Carp flags on a pole.
    g.rect(2, 1, 1, 25, DARK_WOOD).rect(1, 0, 3, 2, GOLD);
    for (const [y, colour, w] of [[3, INK, 17], [10, RED, 15], [17, BLUE, 13]] as const) {
      g.rect(4, y, w, 5, colour).rect(3 + w, y - 1, 2, 2, colour).rect(3 + w, y + 4, 2, 2, colour);
      g.rect(5, y + 1, 2, 2, WHITE).rect(6, y + 2, 1, 1, INK).rect(9, y + 1, 1, 3, GOLD).rect(12, y + 1, 1, 3, GOLD);
    }
  },
  ajisai: (g) => {
    // Hydrangeas under an umbrella.
    peak(g, 11, 1, 7, 10, BLUE);
    g.rect(10, 8, 2, 9, DARK_WOOD);
    g.ellipse(6, 17, 5, 4, LIGHT_BLUE).ellipse(15, 18, 6, 4, WISTERIA).rect(2, 20, 18, 2, PINE).rect(5, 22, 12, 4, WOOD);
    g.outline(INK);
    for (const [x, y] of [[4, 15], [7, 18], [13, 16], [17, 19], [14, 19]]) g.rect(x, y, 2, 2, WHITE);
  },
  tanabata: (g) => {
    // Bamboo hung with wish strips.
    g.rect(10, 1, 2, 22, PINE).rect(3, 5, 8, 1, PINE).rect(11, 9, 8, 1, PINE).rect(4, 13, 7, 1, PINE).rect(6, 23, 10, 3, WOOD);
    g.rect(3, 6, 3, 6, RED).rect(15, 10, 3, 6, BLUE).rect(5, 14, 3, 6, GOLD).rect(12, 3, 3, 5, DEEP_PINK);
    g.outline(INK).rect(4, 7, 1, 3, CREAM).rect(16, 11, 1, 3, CREAM).rect(6, 15, 1, 3, INK).rect(17, 2, 3, 1, GOLD).rect(18, 1, 1, 3, GOLD);
  },
  matsuri: (g) => {
    // A food stall with a striped roof and a lantern.
    g.rect(1, 6, 20, 4, RED);
    for (let x = 2; x < 21; x += 4) g.rect(x, 6, 2, 4, WHITE);
    g.rect(2, 10, 2, 16, DARK_WOOD).rect(18, 10, 2, 16, DARK_WOOD).rect(4, 18, 14, 8, WOOD).rect(4, 18, 14, 2, DARK_WOOD);
    g.ellipse(11, 3, 3, 3, CORAL);
    g.outline(INK).ellipse(7, 14, 2, 3, CORAL).rect(6, 14, 2, 1, GOLD).rect(9, 22, 4, 3, GOLD).rect(12, 15, 1, 3, INK).rect(14, 15, 1, 3, INK);
  },
  tsukimi: (g) => {
    // The moon, dumplings stacked on a stand, and pampas grass.
    g.ellipse(7, 7, 6, 6, GOLD).rect(17, 6, 1, 14, DARK_GOLD).rect(20, 8, 1, 12, DARK_GOLD);
    g.ellipse(17, 5, 2, 4, STRAW).ellipse(20, 7, 2, 3, STRAW);
    g.ellipse(6, 18, 2.5, 2.5, WHITE).ellipse(11, 18, 2.5, 2.5, WHITE).ellipse(16, 18, 2.5, 2.5, WHITE).ellipse(8.5, 14.5, 2.5, 2.5, WHITE).ellipse(13.5, 14.5, 2.5, 2.5, WHITE).ellipse(11, 11, 2.5, 2.5, WHITE);
    g.rect(2, 21, 18, 2, WOOD).rect(6, 23, 10, 3, DARK_WOOD);
    g.outline(INK).rect(5, 5, 2, 2, DARK_GOLD).rect(8, 8, 2, 2, DARK_GOLD);
  },
  halloween: (g) => {
    // A pumpkin lantern with a small ghost.
    g.ellipse(9, 19, 8, 6, CORAL).rect(8, 10, 3, 3, DARK_WOOD);
    g.ellipse(18, 8, 4, 5, WHITE).rect(14, 8, 8, 7, WHITE).rect(16, 14, 1, 1, "#FFFFFF");
    g.outline(INK).rect(5, 17, 3, 2, GOLD).rect(11, 17, 3, 2, GOLD).rect(6, 21, 7, 2, GOLD).rect(8, 21, 1, 1, CORAL).rect(10, 22, 1, 1, CORAL);
    g.rect(16, 7, 1, 2, INK).rect(19, 7, 1, 2, INK);
  },
  momiji: (g) => {
    // A maple in red over a basket of sweet potatoes.
    g.rect(9, 10, 3, 14, DARK_WOOD).ellipse(10, 8, 9, 6, RED).ellipse(5, 11, 5, 4, CORAL).ellipse(16, 11, 5, 4, CORAL);
    g.ellipse(16, 21, 4, 2, DARK_WISTERIA).rect(12, 22, 9, 4, WOOD);
    g.outline(INK);
    for (const [x, y] of [[5, 6], [12, 5], [15, 8], [8, 9]]) g.rect(x, y, 2, 2, GOLD);
    for (const [x, y] of [[2, 22], [5, 24], [1, 25], [7, 23]]) g.rect(x, y, 2, 1, RED);
  },
  christmas: (g) => {
    peak(g, 11, 2, 9, 6, PINE); peak(g, 11, 7, 15, 8, PINE); peak(g, 11, 12, 21, 10, PINE);
    g.rect(9, 22, 4, 4, DARK_WOOD);
    g.outline(INK).rect(9, 0, 4, 2, GOLD).rect(10, 2, 2, 1, GOLD);
    for (const [x, y, c] of [[9, 7, RED], [13, 10, GOLD], [7, 13, GOLD], [12, 15, RED], [5, 18, RED], [10, 19, GOLD], [15, 19, WHITE]] as const) g.rect(x, y, 2, 2, c);
    g.rect(1, 22, 5, 4, RED).rect(3, 22, 1, 4, CREAM).rect(16, 23, 5, 3, BLUE).rect(18, 23, 1, 3, CREAM);
  },
  omisoka: (g) => {
    // A bowl of noodles, steaming, under a temple bell.
    peak(g, 11, 2, 4, 5, DARK_GOLD);
    g.rect(6, 5, 10, 7, DARK_GOLD).rect(5, 11, 12, 2, DARK_GOLD);
    g.rect(2, 18, 18, 3, DARK_WOOD).rect(4, 21, 14, 3, RED).rect(7, 24, 8, 2, RED);
    g.outline(INK).rect(8, 7, 6, 1, GOLD).rect(10, 9, 2, 2, GOLD);
    g.rect(4, 18, 14, 1, CREAM).rect(6, 17, 3, 1, CREAM).rect(11, 17, 4, 1, CREAM).rect(7, 14, 1, 2, WHITE).rect(13, 15, 1, 2, WHITE).rect(10, 13, 1, 2, WHITE);
  },
};

export const eventArt = (id: EventId): Picture => picture(`event-${id}`, 22, 26, DRAWINGS[id]);

/** The two colours of each event's flags. */
const COLOURS: Record<EventId, [string, string]> = {
  "new-year": [RED, WHITE], setsubun: [CORAL, STRAW], valentine: [DEEP_PINK, CREAM], hinamatsuri: [PINK, WHITE], hanami: [PINK, DEEP_PINK], kodomo: [BLUE, WHITE], ajisai: [WISTERIA, LIGHT_BLUE],
  tanabata: [DARK_WISTERIA, GOLD], matsuri: [RED, GOLD], tsukimi: [DARK_WISTERIA, CREAM], halloween: [CORAL, INK], momiji: [RED, CORAL], christmas: [RED, PINE], omisoka: [BLUE, CREAM],
};

/** A narrow banner on a pole, as shops put out in Japan. */
export function eventFlag(id: EventId): Picture {
  const [one, two] = COLOURS[id];
  return picture(`flag-${id}`, 9, 26, (g) => {
    g.rect(1, 1, 1, 25, DARK_WOOD).rect(1, 1, 7, 1, DARK_WOOD).rect(2, 2, 6, 16, one);
    g.outline(INK).rect(4, 5, 2, 2, two).rect(3, 6, 4, 1, two).rect(2, 11, 6, 1, two).rect(2, 15, 6, 2, two);
  });
}
