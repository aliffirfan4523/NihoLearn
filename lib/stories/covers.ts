import { personArt } from "@/lib/street/people-art";
import { picture, train, type Picture } from "@/lib/street/scenery";
import { thingArt } from "@/lib/street/room-art";

const INK = "#3B2A35";
const RED = "#D63A4F";
const BLUE = "#4F7BD9";
const LIGHT_BLUE = "#9DB9F2";
const GOLD = "#F2B33D";
const DARK_GOLD = "#C98A1B";
const WHITE = "#FFFFFF";
const STONE = "#CFC6CC";

const rubbishBags = () =>
  picture("rubbish-bags", 26, 15, (g) => {
    for (const x of [6, 19]) g.ellipse(x, 9.5, 5, 4.5, WHITE).rect(x - 1, 2, 3, 3, WHITE);
    g.outline(INK);
    for (const x of [6, 19]) g.rect(x - 1, 5, 3, 1, RED).rect(x - 3, 9, 2, 1, STONE).rect(x + 1, 11, 2, 1, STONE).rect(x - 1, 8, 2, 1, STONE);
  });

const key = () =>
  picture("key", 22, 11, (g) => {
    g.ellipse(5.5, 5.5, 4.4, 4.4, GOLD).rect(9, 4, 11, 3, GOLD).rect(14, 7, 2, 2, GOLD).rect(18, 7, 2, 2, GOLD);
    g.outline(INK).ellipse(5.5, 5.5, 1.6, 1.6, INK).rect(10, 6, 10, 1, DARK_GOLD);
  });

const medicine = () =>
  picture("medicine", 14, 20, (g) => {
    g.rect(3, 6, 8, 13, LIGHT_BLUE).rect(4, 4, 6, 2, LIGHT_BLUE).rect(4, 1, 6, 3, WHITE).outline(INK);
    g.rect(3, 9, 8, 7, WHITE).rect(6, 10, 2, 5, RED).rect(5, 11, 4, 3, RED);
  });

const curry = () =>
  picture("curry", 26, 13, (g) => {
    g.ellipse(9, 6.5, 6, 4.5, WHITE).ellipse(17, 7, 6.5, 3.6, DARK_GOLD).rect(2, 8, 22, 2, LIGHT_BLUE).rect(6, 10, 14, 2, LIGHT_BLUE).outline(INK);
    g.rect(14, 5, 2, 2, "#F08A4B").rect(18, 6, 2, 1, GOLD).rect(20, 5, 1, 1, RED);
  });

const sea = () =>
  picture("sea", 80, 14, (g) => {
    g.rect(0, 0, 80, 14, LIGHT_BLUE).rect(0, 4, 80, 10, BLUE);
    for (let i = 0; i < 14; i++) g.rect(i * 6 + (i % 2) * 2, 2 + (i % 3) * 4, 3, 1, WHITE);
  });

interface Piece { art: Picture; /** From the middle of the picture. */ x: number; scale?: number; /** Up from the road. */ up?: number }

/** Covers for the stories that do not belong to a shop on the street. */
export const STORY_COVERS: Record<string, { label: string; pieces: Piece[] }> = {
  story_next_door: { label: "Two neighbours saying hello", pieces: [{ art: personArt("mori"), x: -17 }, { art: personArt("tanaka"), x: 4 }] },
  story_rubbish_day: { label: "Two rubbish bags waiting by the road", pieces: [{ art: personArt("student"), x: -23 }, { art: rubbishBags(), x: -6 }] },
  story_no_key: { label: "Someone looking for a key", pieces: [{ art: personArt("tanaka"), x: -23 }, { art: key(), x: -4, scale: 1.2, up: 8 }] },
  story_medicine: { label: "A bottle of medicine", pieces: [{ art: personArt("teacher"), x: -20 }, { art: medicine(), x: 2 }] },
  story_heavy_parcel: { label: "Someone next to a big box", pieces: [{ art: personArt("satou"), x: -24 }, { art: thingArt("box", true), x: -7, scale: 1.4 }] },
  story_spicy_curry: { label: "A plate of curry", pieces: [{ art: personArt("mori"), x: -24 }, { art: curry(), x: -8, scale: 1.3 }] },
  story_wrong_train: { label: "A train beside the sea", pieces: [{ art: sea(), x: -40, up: 11 }, { art: train(), x: -38 }] },
};
