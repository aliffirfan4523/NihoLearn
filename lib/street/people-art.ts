import type { PersonId } from "@/lib/street/people";
import type { HostShopId } from "@/lib/street/pixels";
import type { TownspersonId } from "@/lib/street/townsfolk";
import { picture, type Picture } from "@/lib/street/scenery";

/** The people of the town, about twice as tall as Tama. No green. */

const INK = "#2A1C18";
const COCOA = "#4B2A20";
const DARK_WOOD = "#7A4B3A";
const WOOD = "#C08A5A";
const WHITE = "#FFFFFF";
const CREAM = "#FFF3DC";
const CORAL = "#FF7F5C";
const GOLD = "#FFB938";
const WISTERIA = "#A98BEB";
const DARK_WISTERIA = "#7657B8";
const LILAC = "#DCCEFC";
const PINK = "#FFC2CF";
const DEEP_PINK = "#F291A8";
const STONE = "#B8ADB0";
const RED = "#D63A4F";
const BLUE = "#4F7BD9";
const LIGHT_BLUE = "#9DB9F2";
const SKIN = "#FFDCB8";
const TAN = "#E9B588";

interface Look {
  hair: string;
  /** Hair down to the shoulders, or tied up. */
  long?: boolean;
  bun?: boolean;
  skin?: string;
  top: string;
  legs: string;
  apron?: string;
  sash?: string;
  tie?: string;
  /** A sailor collar or a jacket's lapels. */
  collar?: string;
  glasses?: "clear" | "dark";
  /** Straps over both shoulders. */
  bag?: string;
  moustache?: boolean;
  /** Hair swept up. */
  spikes?: boolean;
  hat?: { kind: "tall" | "cap" | "band" | "straw" | "beret"; colour: string };
}

const NIGHT = "#3A3040";

const LOOKS: Record<PersonId | `host-${HostShopId}` | TownspersonId, Look> = {
  granny: { hair: STONE, bun: true, top: WISTERIA, legs: DARK_WISTERIA, sash: GOLD },
  chef: { hair: COCOA, top: WHITE, legs: BLUE, apron: LIGHT_BLUE, hat: { kind: "tall", colour: WHITE } },
  student: { hair: INK, top: BLUE, legs: COCOA, sash: RED, hat: { kind: "cap", colour: GOLD } },
  florist: { hair: DARK_WOOD, long: true, skin: TAN, top: CORAL, legs: COCOA, apron: CREAM, hat: { kind: "straw", colour: GOLD } },
  postman: { hair: COCOA, top: RED, legs: COCOA, sash: DARK_WOOD, hat: { kind: "cap", colour: RED } },
  painter: { hair: CORAL, long: true, top: LILAC, legs: DARK_WISTERIA, apron: WHITE, hat: { kind: "beret", colour: DEEP_PINK } },
  tourist: { hair: GOLD, long: true, top: PINK, legs: BLUE, bag: CORAL, hat: { kind: "straw", colour: CREAM } },
  clerk: { hair: COCOA, bun: true, top: WHITE, legs: INK, collar: LILAC, glasses: "clear" },
  singer: { hair: DEEP_PINK, spikes: true, top: INK, legs: DARK_WISTERIA, sash: GOLD, glasses: "dark" },
  runner: { hair: INK, skin: TAN, top: CORAL, legs: SKIN, hat: { kind: "band", colour: WHITE } },
  driver: { hair: STONE, top: BLUE, legs: COCOA, tie: GOLD, moustache: true, hat: { kind: "cap", colour: BLUE } },
  monk: { hair: SKIN, top: GOLD, legs: CORAL, sash: CORAL },
  dancer: { hair: INK, bun: true, top: DEEP_PINK, legs: RED, sash: GOLD, collar: WHITE },
  carpenter: { hair: DARK_WOOD, skin: TAN, top: DARK_WISTERIA, legs: COCOA, apron: WOOD, hat: { kind: "band", colour: LIGHT_BLUE } },
  samurai: { hair: INK, spikes: true, top: BLUE, legs: STONE, collar: WHITE, sash: INK, moustache: true },
  "host-wear": { hair: CORAL, long: true, top: BLUE, legs: INK },
  "host-cake": { hair: DARK_WOOD, bun: true, top: WHITE, legs: DARK_WISTERIA, apron: PINK, hat: { kind: "tall", colour: WHITE } },
  "host-iceCream": { hair: COCOA, top: LIGHT_BLUE, legs: BLUE, apron: WHITE, hat: { kind: "beret", colour: PINK } },
  "host-steak": { hair: INK, skin: TAN, top: RED, legs: INK, apron: WHITE, moustache: true, hat: { kind: "tall", colour: WHITE } },
  "host-tennis": { hair: GOLD, top: WHITE, legs: SKIN, collar: WISTERIA, hat: { kind: "band", colour: WISTERIA } },
  "host-coffee": { hair: STONE, top: WHITE, legs: COCOA, apron: COCOA, glasses: "clear", moustache: true },
  "host-phone": { hair: INK, long: true, top: BLUE, legs: INK, collar: WHITE },
  "host-tyre": { hair: DARK_WOOD, skin: TAN, top: STONE, legs: STONE, sash: GOLD, hat: { kind: "cap", colour: GOLD } },
  "host-hotel": { hair: INK, top: DARK_WISTERIA, legs: INK, collar: GOLD, tie: GOLD, hat: { kind: "cap", colour: RED } },
  "host-tower": { hair: COCOA, bun: true, top: RED, legs: WHITE, collar: WHITE, hat: { kind: "beret", colour: RED } },
  "host-dumplings": { hair: STONE, bun: true, top: WISTERIA, legs: COCOA, apron: WHITE },
  "host-mountain": { hair: DARK_WOOD, skin: TAN, top: RED, legs: COCOA, bag: WOOD, moustache: true, hat: { kind: "straw", colour: WOOD } },
  "host-pottery": { hair: INK, skin: TAN, top: BLUE, legs: INK, apron: WOOD, hat: { kind: "band", colour: WHITE } },
  "host-moon": { hair: INK, long: true, top: DARK_WISTERIA, legs: LILAC, sash: GOLD, collar: LILAC },
  "host-photo": { hair: COCOA, top: CREAM, legs: DARK_WOOD, bag: INK, glasses: "clear", hat: { kind: "beret", colour: COCOA } },
  "host-school": { hair: STONE, top: DARK_WOOD, legs: COCOA, collar: WHITE, tie: BLUE, glasses: "clear", moustache: true },
  "host-trains": { hair: INK, top: DARK_WISTERIA, legs: INK, collar: GOLD, hat: { kind: "cap", colour: DARK_WISTERIA } },
  "host-bank": { hair: COCOA, bun: true, top: STONE, legs: INK, collar: WHITE, sash: INK },
  "host-castle": { hair: WHITE, bun: true, top: RED, legs: GOLD, collar: WHITE, sash: GOLD, moustache: true },
  "host-house": { hair: COCOA, long: true, top: GOLD, legs: BLUE },
  "host-persimmon": { hair: INK, skin: TAN, top: WHITE, legs: COCOA, apron: CORAL, hat: { kind: "band", colour: CORAL } },
  "host-sushi": { hair: INK, top: WHITE, legs: BLUE, apron: BLUE, hat: { kind: "band", colour: LIGHT_BLUE } },
  "host-clock": { hair: STONE, top: DARK_WISTERIA, legs: COCOA, apron: GOLD },
  "host-butcher": { hair: DARK_WOOD, skin: TAN, top: WHITE, legs: COCOA, apron: RED, hat: { kind: "cap", colour: WHITE } },
  "host-flower": { hair: DARK_WOOD, bun: true, top: PINK, legs: DARK_WISTERIA, apron: WISTERIA },
  "host-riceCake": { hair: STONE, bun: true, top: CORAL, legs: COCOA, apron: WHITE, hat: { kind: "band", colour: WHITE } },
  "host-bath": { hair: INK, skin: TAN, top: LIGHT_BLUE, legs: BLUE, sash: CORAL, hat: { kind: "band", colour: WHITE } },
  "host-bird": { hair: GOLD, long: true, top: RED, legs: COCOA },
  "host-book": { hair: COCOA, bun: true, top: CREAM, legs: DARK_WISTERIA, sash: WISTERIA },
  stationWorker: { hair: COCOA, top: DARK_WISTERIA, legs: DARK_WISTERIA, tie: GOLD, hat: { kind: "cap", colour: DARK_WISTERIA } },
  tanaka: { hair: INK, top: STONE, legs: STONE, collar: WHITE, tie: RED, glasses: "clear" },
  yui: { hair: COCOA, long: true, top: WHITE, legs: SKIN, collar: BLUE, tie: RED, sash: BLUE },
  ken: { hair: DARK_WOOD, top: GOLD, legs: BLUE, bag: RED, hat: { kind: "cap", colour: GOLD } },
  sam: { hair: GOLD, skin: SKIN, top: RED, legs: BLUE, bag: DARK_WOOD, moustache: true },
  teacher: { hair: INK, bun: true, top: CREAM, legs: COCOA, collar: WISTERIA, glasses: "clear" },
  satou: { hair: DARK_WOOD, top: WHITE, legs: COCOA, apron: WISTERIA, collar: CORAL },
  suzuki: { hair: COCOA, bun: true, top: CREAM, legs: COCOA, apron: CORAL, hat: { kind: "band", colour: CORAL } },
  mori: { hair: DEEP_PINK, long: true, top: INK, legs: STONE, sash: GOLD },
  cook: { hair: INK, skin: TAN, top: INK, legs: INK, apron: WHITE, moustache: true, hat: { kind: "band", colour: RED } },
  officer: { hair: INK, skin: TAN, top: BLUE, legs: INK, tie: INK, sash: INK, hat: { kind: "cap", colour: BLUE } },
  tetsu: { hair: GOLD, spikes: true, top: CORAL, legs: WHITE, collar: GOLD, glasses: "dark" },
  kuroda: { hair: INK, skin: TAN, top: NIGHT, legs: NIGHT, collar: WHITE, tie: RED, glasses: "dark", moustache: true },
  ogawa: { hair: DARK_WOOD, long: true, top: DARK_WISTERIA, legs: COCOA, collar: WHITE, glasses: "clear" },
  hayashi: { hair: INK, top: WHITE, legs: INK, collar: RED, tie: RED, apron: CORAL },
  itou: { hair: COCOA, bun: true, top: WHITE, legs: LIGHT_BLUE, collar: LIGHT_BLUE, glasses: "clear" },
  nakamura: { hair: CORAL, long: true, top: CREAM, legs: DARK_WOOD, apron: GOLD, hat: { kind: "tall", colour: WHITE } },
  matsuda: { hair: WHITE, top: WOOD, legs: COCOA, moustache: true, glasses: "clear", hat: { kind: "beret", colour: DARK_WOOD } },
  mei: { hair: INK, bun: true, top: PINK, legs: SKIN, sash: DEEP_PINK, bag: GOLD },
  nami: { hair: COCOA, long: true, skin: TAN, top: CORAL, legs: SKIN, apron: LIGHT_BLUE, hat: { kind: "band", colour: GOLD } },
  umino: { hair: INK, top: BLUE, legs: BLUE, sash: GOLD, hat: { kind: "cap", colour: LIGHT_BLUE } },
  fujita: { hair: STONE, bun: true, top: DEEP_PINK, legs: DARK_WISTERIA, apron: CREAM },
  miko: { hair: INK, long: true, top: WHITE, legs: RED, collar: RED, sash: RED },
  okami: { hair: INK, bun: true, top: WISTERIA, legs: WISTERIA, collar: WHITE, sash: DARK_WISTERIA },
  fisher: { hair: WHITE, skin: TAN, top: BLUE, legs: GOLD, moustache: true, apron: GOLD, hat: { kind: "band", colour: WHITE } },
  ryou: { hair: GOLD, spikes: true, skin: TAN, top: INK, legs: INK, sash: CORAL },
  linh: { hair: INK, long: true, top: GOLD, legs: BLUE, bag: INK, hat: { kind: "straw", colour: CREAM } },
};
export type LookId = keyof typeof LOOKS;

export const PERSON_WIDTH = 14;
export const PERSON_HEIGHT = 25;

export const personArt = (id: LookId): Picture =>
  picture(`person-${id}`, PERSON_WIDTH, PERSON_HEIGHT, (g) => {
    const { hair, long, bun, skin = SKIN, top, legs, apron, sash, hat, tie, collar, glasses, bag, moustache, spikes } = LOOKS[id];
    // Hair behind, body, arms, then the face in front.
    if (long) g.rect(2, 7, 10, 7, hair);
    if (bun && !hat) g.rect(5, 1, 4, 3, hair);
    g.rect(4, 20, 2, 4, legs).rect(8, 20, 2, 4, legs).rect(3, 13, 8, 8, top).rect(2, 14, 1, 5, top).rect(11, 14, 1, 5, top).rect(2, 19, 1, 1, skin).rect(11, 19, 1, 1, skin);
    if (apron) g.rect(4, 15, 6, 6, apron);
    if (sash) g.rect(3, 16, 8, 2, sash);
    if (collar) g.rect(4, 13, 6, 1, collar).rect(5, 14, 4, 1, collar);
    if (tie) g.rect(6, 14, 2, 4, tie);
    if (bag) g.rect(3, 13, 1, 5, bag).rect(10, 13, 1, 5, bag);
    g.rect(3, 5, 8, 8, skin).rect(3, 4, 8, 3, hair).rect(3, 7, 1, 2, hair).rect(10, 7, 1, 2, hair);
    if (spikes) g.rect(3, 3, 8, 1, hair).rect(4, 2, 1, 1, hair).rect(6, 1, 2, 2, hair).rect(9, 2, 1, 1, hair);
    if (hat?.kind === "tall") g.rect(3, 1, 8, 3, hat.colour).rect(4, 4, 6, 2, hat.colour);
    if (hat?.kind === "cap") g.rect(3, 3, 8, 3, hat.colour).rect(2, 6, 7, 1, hat.colour);
    if (hat?.kind === "band") g.rect(3, 6, 8, 1, hat.colour);
    if (hat?.kind === "straw") g.rect(4, 2, 6, 3, hat.colour).rect(1, 5, 12, 1, hat.colour).rect(4, 4, 6, 1, CORAL);
    if (hat?.kind === "beret") g.rect(2, 3, 9, 2, hat.colour).rect(6, 2, 1, 1, hat.colour);
    g.outline(INK).rect(5, 9, 1, 2, INK).rect(8, 9, 1, 2, INK).rect(4, 11, 1, 1, DEEP_PINK).rect(9, 11, 1, 1, DEEP_PINK).rect(6, 11, 2, 1, DARK_WOOD);
    if (glasses === "clear") g.rect(4, 9, 6, 2, WHITE).rect(3, 8, 8, 1, DARK_WOOD).rect(5, 9, 1, 2, INK).rect(8, 9, 1, 2, INK);
    if (glasses === "dark") g.rect(4, 9, 3, 2, INK).rect(8, 9, 2, 2, INK).rect(3, 9, 8, 1, INK).rect(4, 9, 1, 1, LILAC).rect(8, 9, 1, 1, LILAC);
    if (moustache) g.rect(5, 11, 4, 1, hair === GOLD ? "#C97F1E" : hair);
  });

/** Hangs over someone who has a job, or who waits for Tama. */
export const jobMark = () =>
  picture("job-mark", 9, 12, (g) => {
    g.rect(1, 1, 7, 8, GOLD).rect(3, 9, 3, 1, GOLD).rect(4, 10, 1, 1, GOLD).outline(INK).rect(4, 2, 1, 4, INK).rect(4, 7, 1, 1, INK);
  });

export const counter = () =>
  picture("counter", 32, 12, (g) => {
    g.rect(1, 1, 30, 3, WOOD).rect(2, 4, 28, 7, DARK_WOOD).outline(INK);
    for (const x of [8, 15, 22]) g.rect(x, 5, 1, 6, COCOA);
    g.rect(2, 1, 28, 1, "#D9A875").rect(23, 0, 5, 1, GOLD);
  });
